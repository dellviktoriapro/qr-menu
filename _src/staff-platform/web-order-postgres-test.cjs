// Run from repository root with PGLITE_MODULE pointing to the installed test runtime.
const fs=require('fs');const {PGlite}=require(process.env.PGLITE_MODULE||'@electric-sql/pglite');
(async()=>{const db=new PGlite();await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,deleted_at timestamptz);create function auth.uid() returns uuid language sql as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;`);
for(const file of ['20261106081656_foundation_baseline.sql','20261106081658_staff_commands.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+file,'utf8'));
await db.exec(`alter table public.rp_cafes add archived_at timestamptz;alter table auth.users add raw_app_meta_data jsonb default '{}';create table rp_private.manual_accounts(user_id uuid primary key);create schema storage;create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);alter table public.rp_order_items add served_at timestamptz;alter table public.rp_order_items add served_by uuid;create function rp_private.normalized_phone(p text) returns text language plpgsql as $$begin if p!~'^[+][1-9][0-9]{7,14}$' then raise exception 'INVALID_PHONE';end if;return p;end $$;`);
await db.exec(fs.readFileSync('_src/staff-platform/staff-module.sql','utf8'));
for(const file of ['20261123000400_multiple_staff_roles.sql','20261123000500_waiter_readiness.sql','20261123000600_unassigned_web_orders.sql','20261123000700_printer_settings.sql']){await db.exec(fs.readFileSync('supabase/migrations/'+file,'utf8'));console.log('Compiled',file)}
await db.exec(`insert into auth.users(id) values('00000000-0000-4000-8000-000000000001');insert into public.rp_cafes(id,slug,name) values('00000000-0000-4000-8000-000000000010','sun-sea','Sun&Sea');insert into public.rp_memberships(cafe_id,user_id,role,display_name) values('00000000-0000-4000-8000-000000000010','00000000-0000-4000-8000-000000000001','waiter','Test');update public.rp_memberships set roles=array['waiter','bar'];insert into public.rp_tables(id,cafe_id,label,seats) values('00000000-0000-4000-8000-000000000020','00000000-0000-4000-8000-000000000010','15',4);insert into public.rp_menu_items(id,cafe_id,external_key,names,station,price_minor) values('00000000-0000-4000-8000-000000000030','00000000-0000-4000-8000-000000000010','sunsea|drinks|0','{"ru":"Тест","vi":"Test"}','bar',35000);select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);`);
const c='00000000-0000-4000-8000-000000000010',r='00000000-0000-4000-8000-000000000040',items=JSON.stringify([{id:'00000000-0000-4000-8000-000000000030',quantity:2,price:35000,note:'Без льда'}]);
await db.query('select public.rp_web_submit($1,$2,$3,$4,$5)', ['sun-sea',r,'online','+84901234567',items]);await db.query('select public.rp_web_submit($1,$2,$3,$4,$5)', ['sun-sea',r,'online','+84901234567',items]);console.log('Submitted/retried',JSON.stringify((await db.query('select public.rp_web_pending($1) pending',[c])).rows));
const accepted=await db.query('select public.rp_web_accept($1,$2,$3,false) result',[c,r,'15']);console.log('Accepted',JSON.stringify(accepted.rows));await db.query('select public.rp_web_accept($1,$2,$3,false)',[c,r,'15']);
console.log('Orders',JSON.stringify((await db.query('select status,comment from public.rp_orders')).rows));
const order=(await db.query('select id,version from public.rp_orders')).rows[0];await db.query('select public.rp_waiter_ready($1,$2,$3)',[c,'00000000-0000-4000-8000-000000000050',JSON.stringify({order_id:order.id,version:order.version,station:'bar'})]);console.log('Readiness',(await db.query('select status from public.rp_orders')).rows[0].status);
try{await db.query('select public.rp_printer_settings($1,null)',[c]);throw Error('Waiter read printer secret settings')}catch(e){if(e.message==='Waiter read printer secret settings')throw e;console.log('Denied waiter printer settings')}
await db.query('select public.rp_switch_role($1,$2)',[c,'bar']);try{await db.query('select public.rp_switch_role($1,$2)',[c,'manager']);throw Error('Role escalation allowed')}catch(e){if(e.message==='Role escalation allowed')throw e;console.log('Denied unassigned manager role')}
await db.exec(`insert into auth.users(id,email,email_confirmed_at) values('00000000-0000-4000-8000-000000000002','owner@example.invalid',now());insert into public.rp_memberships(cafe_id,user_id,role,display_name) values('${c}','00000000-0000-4000-8000-000000000002','owner','Owner');`);
const body={actor_id:'00000000-0000-4000-8000-000000000002',cafe_id:c,request_id:'00000000-0000-4000-8000-000000000060',user_id:'00000000-0000-4000-8000-000000000001',role:'waiter',roles:['waiter','bar'],active:true};await db.query('select rp_private.staff_gateway($1,$2)',['member_set',JSON.stringify(body)]);console.log('Owner assigned roles',(await db.query('select roles from public.rp_memberships where user_id=$1',[body.user_id])).rows);
await db.query('select rp_private.staff_gateway($1,$2)',['member_set',JSON.stringify(body)]);console.log('Gateway snapshot',JSON.stringify((await db.query('select rp_private.staff_gateway($1,$2)',['snapshot',JSON.stringify({actor_id:body.actor_id,cafe_id:c})])).rows));
await db.exec(fs.readFileSync('supabase/migrations/20261123000300_bill_review.sql','utf8'));await db.exec(fs.readFileSync('supabase/migrations/20261123000800_owner_only_bill_review.sql','utf8'));const bill=(await db.query('select id from public.rp_bills limit 1')).rows[0].id;await db.query("update public.rp_bills set status='closed',closed_at=now() where id=$1",[bill]);
await db.exec(`create or replace function rp_private.require_member(c uuid) returns public.rp_memberships language plpgsql security definer as $$declare m public.rp_memberships;begin select * into m from public.rp_memberships where cafe_id=c and user_id=auth.uid();m.role:='owner';return m;end $$;`);
try{await db.query('select public.rp_bill_review($1,$2)',[c,bill]);throw Error('Effective owner bypassed actual ownership')}catch(e){if(e.message==='Effective owner bypassed actual ownership')throw e;console.log('Denied emulated owner review')}
await db.query("select set_config('request.jwt.claim.sub',$1,false)",[body.actor_id]);await db.query('select public.rp_bill_review($1,$2)',[c,bill]);if(!(await db.query('select reviewed_at from public.rp_bills where id=$1',[bill])).rows[0].reviewed_at)throw Error('Actual owner review failed');console.log('PASS actual owner can review; emulated platform owner cannot');
await db.exec(`create table rp_private.guest_submissions(id uuid,cafe_id uuid,items_snapshot jsonb,accepted_at timestamptz,rejected_at timestamptz);create table rp_private.guest_test_entry(cafe_id uuid,enabled boolean,entry_token_hash text);`);
for(const file of ['20261124000100_waiter_direct_service.sql','20261124000200_prepare_incoming.sql','20261124000300_test_menu_unassigned.sql','20261124052945_incoming_order_additions.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+file,'utf8'));
await db.query("insert into rp_private.guest_test_entry values($1,true,encode(sha256(convert_to(repeat('a',64),'UTF8')),'hex'))",[c]);
const incoming='00000000-0000-4000-8000-000000000070',prepare='00000000-0000-4000-8000-000000000071';await db.query('select public.rp_test_entry_submit($1,$2,$3)',['a'.repeat(64),incoming,JSON.stringify({lang:'ru',checks:[{label:'Common',items:[{key:'sunsea|drinks|0',quantity:1,note:'Guest note'}]}]})]);
const prepared=await db.query('select public.rp_prepare_incoming($1,$2,$3) result',[c,prepare,JSON.stringify({submission_id:incoming,table:'15',comment:'Общий комментарий',wishes:['noice'],additions:[{items:[{id:'00000000-0000-4000-8000-000000000030',quantity:2,note:'Добавлено официантом',price:1}]}],checks:[{items:[{note:'Без льда; note'}]}]})]);
const preparedOrder=prepared.rows[0].result.order_ids[0];const added=(await db.query('select quantity,unit_price_minor,note from public.rp_order_items where order_id=$1 and note=$2',[preparedOrder,'Добавлено официантом'])).rows[0];if(!added||added.quantity!==2||Number(added.unit_price_minor)!==35000)throw Error('Added item server quote/quantity lost');const preparedRow=(await db.query('select id,version,comment,wishes from public.rp_orders where id=$1',[preparedOrder])).rows[0];if(!preparedRow.comment.includes('Общий комментарий')||!preparedRow.wishes.includes('noice'))throw Error('Staff comments lost');const line=(await db.query('select note from public.rp_order_items where order_id=$1',[preparedOrder])).rows[0];if(line.note!=='Без льда; note')throw Error('Line comment lost');
await db.query('select public.rp_waiter_serve($1,$2,$3)',[c,'00000000-0000-4000-8000-000000000072',JSON.stringify({order_id:preparedOrder,version:preparedRow.version,station:'bar'})]);if((await db.query('select status from public.rp_orders where id=$1',[preparedOrder])).rows[0].status!=='served')throw Error('Direct service failed');console.log('PASS unassigned test entry, staff line/global notes, tags and direct service');
await db.exec(`create table rp_private.guest_visits(id uuid primary key,cafe_id uuid,table_id uuid,expires_at timestamptz default now()+interval '1 hour',closed_at timestamptz);alter table rp_private.guest_submissions add visit_id uuid,add body jsonb default '{"lang":"ru"}',add created_at timestamptz default now(),add accepted_by uuid,add order_ids jsonb;`);await db.exec(fs.readFileSync('supabase/migrations/20261123000200_guest_accept_cook.sql','utf8'));
const legacy='00000000-0000-4000-8000-000000000080';await db.query("insert into rp_private.guest_visits(id,cafe_id,table_id) values($1,$2,$3)",[legacy,c,'00000000-0000-4000-8000-000000000020']);await db.query('insert into rp_private.guest_submissions(id,cafe_id,visit_id,items_snapshot) values($1,$2,$1,$3)',[legacy,c,JSON.stringify([{label:'Legacy',items:[{id:'00000000-0000-4000-8000-000000000030',price:35000,quantity:1,note:'Old'}]}])]);
const leg=await db.query('select public.rp_prepare_incoming($1,$2,$3) result',[c,'00000000-0000-4000-8000-000000000081',JSON.stringify({submission_id:legacy,table:'15',comment:'Legacy staff comment',wishes:['nosugar'],checks:[{items:[{note:'Staff legacy note'}]}]})]);const lrow=(await db.query('select comment,wishes from public.rp_orders where id=$1',[leg.rows[0].result.order_ids[0]])).rows[0];if(lrow.comment!=='Legacy staff comment'||!lrow.wishes.includes('nosugar'))throw Error('Legacy notes lost');console.log('PASS legacy table orders keep staff global comments and tags');

await db.exec(fs.readFileSync('supabase/migrations/20261124093649_issue_and_close_bill.sql','utf8'));const toClose=(await db.query('select id,version from public.rp_bills where status=$1 limit 1',['open'])).rows[0];const payBefore=(await db.query('select count(*)::int n from public.rp_payments')).rows[0].n;const closeR='00000000-0000-4000-8000-000000000099',closeBody=JSON.stringify({bill_id:toClose.id,version:toClose.version});await db.query('select public.rp_bill_issue($1,$2,$3)',[c,closeR,closeBody]);await db.query('select public.rp_bill_issue($1,$2,$3)',[c,closeR,closeBody]);if((await db.query('select status from public.rp_bills where id=$1',[toClose.id])).rows[0].status!=='closed')throw Error('Issue did not close bill');if((await db.query('select count(*)::int n from public.rp_payments')).rows[0].n!==payBefore)throw Error('Issue fabricated a payment');console.log('PASS issue closes cooking bill, retry is idempotent, no fabricated payment');
await db.exec(fs.readFileSync('supabase/migrations/20261216000200_online_without_table.sql','utf8'));
await db.exec('create or replace function rp_private.require_admin() returns void language plpgsql as $$begin return; end$$;');
await db.exec(fs.readFileSync('supabase/migrations/20261216000300_cafe_features.sql','utf8'));
await db.exec(fs.readFileSync('supabase/migrations/20261221000100_contact_privacy.sql','utf8'));
const verify = require('node:assert/strict');
const oldContact=(await db.query("select order_id,phone from rp_private.web_orders where id=$1",[r])).rows[0];
await db.query("update rp_orders set comment=$1 where id=$2",['ОНЛАЙН ЗАКАЗ · '+oldContact.phone+'\nБез лука',oldContact.order_id]);
await db.exec(fs.readFileSync('supabase/migrations/20261222000100_legacy_contact_privacy.sql','utf8'));
verify.equal((await db.query("select comment from rp_orders where id=$1",[oldContact.order_id])).rows[0].comment,'ОНЛАЙН ЗАКАЗ\nБез лука');
verify.equal((await db.query("select phone from rp_private.web_orders where id=$1",[r])).rows[0].phone,oldContact.phone);
console.log('PASS legacy contact removed, note and private original preserved');

const paymentAction=(op,extra={})=>db.query('select rp_private.staff_gateway($1,$2)',[op,{
 cafe_id:c,actor_id:body.actor_id,request_id:crypto.randomUUID(),kind:'payment',content_hash:'a'.repeat(64),...extra
}]);
await db.exec('begin');
const uploadId=crypto.randomUUID();
await paymentAction('asset_prepare',{request_id:uploadId});
await db.query("update rp_memberships set role='manager',roles=array['manager'] where user_id=$1",[body.actor_id]);
for(const op of ['asset_prepare','asset_commit','asset_remove']){
 await db.exec('savepoint denied');
 await verify.rejects(paymentAction(op,{upload_id:uploadId}),/ROLE_DENIED/);
 await db.exec('rollback to savepoint denied');
}
await db.exec('rollback');
console.log('PASS owner QR preparation, denied manager modification including after role change');
verify.equal((await db.query("select has_function_privilege('anon','public.rp_open_contact(uuid,uuid)','execute') allowed")).rows[0].allowed,false);
for(let n=0;n<2;n++){
 const submission_id=crypto.randomUUID();
 await db.query('select public.rp_web_submit($1,$2,$3,$4,$5)', ['sun-sea',submission_id,'online','+84901234567',items]);
 const queue=(await db.query('select public.rp_web_pending($1) q',[c])).rows[0].q;
 if(n===1) verify.equal(queue.find(x=>x.id===submission_id).repeat_contact,true);
 await db.query('select public.rp_prepare_incoming($1,$2,$3)',[c,crypto.randomUUID(),{submission_id,table:'',checks:[{items:[{note:''}]}]}]);
 const row=(await db.query('select o.id,o.comment,o.bill_id from rp_orders o join rp_private.web_orders w on w.order_id=o.id where w.id=$1',[submission_id])).rows[0];
 verify.equal(row.comment,'ОНЛАЙН ЗАКАЗ');
 const contact=async()=> (await db.query('select rp_open_contact($1,$2) number',[c,row.id])).rows[0].number;
 verify.equal(await contact(),'+84901234567');
 await db.exec('begin');
 await db.query("update rp_bills set status='closed',closed_at=now() where id=$1",[row.bill_id]);
 verify.equal(await contact(),null);
 await db.exec('rollback');
}
const remote=(await db.query('select id from public.rp_bills where table_id is null')).rows;
if(remote.length!==2)throw Error('Online visits merged');
await db.query("select rp_private.command($1,$2,'order_create',$3)",[c,crypto.randomUUID(),{online_bill:remote[0].id,items:JSON.parse(items),send:true}]);
if((await db.query('select id from public.rp_orders where bill_id=$1',[remote[0].id])).rows.length!==2)throw Error('Reorder detached');
console.log('PASS independent online bills and reorder without table');
const config=(await db.query('select public.rp_admin_features($1) f',[c])).rows[0].f;
for(const patch of [{online:false},{until_day:'2020-01-01'},{enabled:false},{enabled:true}]){
 const saved=await db.query('select public.rp_admin_features($1,$2) f',[c,{...config,...patch}]);
 config.revision=saved.rows[0].f.revision;
 const send=()=>db.query('select public.rp_web_submit($1,$2,$3,$4,$5)', ['sun-sea',crypto.randomUUID(),'online','+84901234567',items]);
 if(patch.enabled===true)await send();
 else await require('node:assert/strict').rejects(send(),/ONLINE_DISABLED|SUBSCRIPTION_INACTIVE/);
}
console.log('PASS feature toggles, expiry, restore');
await db.exec(fs.readFileSync('supabase/migrations/20261216000400_chez_online.sql','utf8'));
await db.query("update public.rp_cafes set slug='chez-oanh-test' where id=$1",[c]);
const catalog=(await db.query("select public.rp_web_menu('chez-oanh-test') m")).rows[0].m;
if(!catalog.items.length)throw Error('Missing Chez menu');
await db.query('select public.rp_web_submit($1,$2,$3,$4,$5)', ['chez-oanh-test',crypto.randomUUID(),'online','+84901234568',items]);
console.log('PASS Chez online orders');
const assert = require('node:assert/strict');
await db.exec(fs.readFileSync('supabase/migrations/20261217000400_menu_profiles.sql','utf8'));
await db.query("update public.rp_cafes set slug='demo' where id=$1",[c]);
const readMenu = async () => (await db.query("select public.rp_web_menu('demo') m")).rows[0].m;
assert.equal(await readMenu(),null);
await db.query("insert into rp_private.menu_profiles(cafe_id,info) values($1,'{}')",[c]);
assert.equal((await readMenu()).items.length,catalog.items.length);
const orderId = crypto.randomUUID();
const send = payload => db.query("select public.rp_web_submit('demo',$1,'online','+84901234569',$2)",[orderId,payload]);
const changed = JSON.parse(JSON.stringify(typeof items==='string'?JSON.parse(items):items));
changed[0].price++;
await assert.rejects(send(JSON.stringify(changed)),/ITEM_OR_PRICE_CHANGED/);
await send(items);
await send(items);
assert.equal((await db.query("select count(*)::int n from rp_private.web_orders where id=$1",[orderId])).rows[0].n,1);
for(let i=1;i<5;i++)await db.query("select public.rp_web_submit('demo',$1,'online','+84901234569',$2)",[crypto.randomUUID(),items]);
await assert.rejects(db.query("select public.rp_web_submit('demo',$1,'online','+84901234569',$2)",[crypto.randomUUID(),items]),/RATE_LIMIT/);
await send(items);
console.log('PASS rate limit and idempotency at limit');
console.log('PASS standard menu publication, price change and idempotency');
const backup = await db.dumpDataDir();
await db.close();
const restored = new PGlite({loadDataDir:backup});
verify.equal((await restored.query('select count(*)::int n from rp_private.web_orders where id=$1',[orderId])).rows[0].n,1);
verify.equal((await restored.query("select has_function_privilege('anon','public.rp_open_contact(uuid,uuid)','execute') allowed")).rows[0].allowed,false);
await restored.close();
console.log('PASS isolated database restore with orders and privileges');})().catch(e=>{console.error(e.message);process.exitCode=1});
