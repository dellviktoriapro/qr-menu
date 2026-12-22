const assert=require('node:assert/strict'),fs=require('node:fs');
const {PGlite}=require(process.env.PGLITE_MODULE||'@electric-sql/pglite');
(async()=>{
 const db=new PGlite();
 const migration=name=>db.exec(fs.readFileSync('supabase/migrations/'+name,'utf8'));
 try{
  await db.exec(`create role anon;create role authenticated;create role service_role;
   create schema auth;create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,deleted_at timestamptz);
   create function auth.uid() returns uuid language sql as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;`);
  for(const name of ['20261106081656_foundation_baseline.sql','20261106081658_staff_commands.sql','20261106094428_platform_administration.sql','20261123000300_bill_review.sql','20261123000800_owner_only_bill_review.sql','20261124045602_closed_bill_review_actions.sql','20261124132208_bill_history_and_deleted_stats.sql','20261124093649_issue_and_close_bill.sql','20261216000100_split_checks.sql']) await migration(name);
  const adminAccess=fs.readFileSync('_src/staff-platform/platform-admin-cafe-access.sql','utf8').split('-- The employee API')[0];
  await db.exec(adminAccess+'commit;');
  // The incoming function is only patched, never executed in this fixture.
  await db.exec('create table rp_private.web_orders(id uuid);create table rp_private.guest_submissions(id uuid);');
  await migration('20261124052945_incoming_order_additions.sql');
  await migration('20261216000200_online_without_table.sql');
  await migration('20261128124648_lan_print_bridge.sql');
  await migration('20261222000400_close_without_print.sql');
  const id=n=>'00000000-0000-4000-8000-'+String(n).padStart(12,'0');
  const c=id(10),other=id(11),table=id(20),dish=id(30),bill=id(40),online=id(41),foreign=id(42);
  for(let n=1;n<=6;n++)await db.query("insert into auth.users(id,email,email_confirmed_at) values($1,$2,now())",[id(n),'staff'+n+'@example.invalid']);
  await db.query("insert into public.rp_cafes(id,slug,name) values($1,'fixture','Fixture'),($2,'other','Other')",[c,other]);
  for(const [n,role] of [[1,'owner'],[2,'waiter'],[3,'manager'],[4,'kitchen'],[5,'bar']])await db.query('insert into public.rp_memberships(cafe_id,user_id,role,display_name) values($1,$2,$3,$3)',[c,id(n),role]);
  await db.query('insert into rp_private.platform_admins values($1,true)',[id(6)]);
  await db.query("insert into public.rp_tables(id,cafe_id,label,seats) values($1,$2,'1',4)",[table,c]);
  await db.query("insert into public.rp_menu_items(id,cafe_id,external_key,names,station,price_minor) values($1,$2,'test',$3,'kitchen',70000)",[dish,c,{ru:"Тест",vi:"Test"}]);
  await db.query("insert into public.rp_bills(id,cafe_id,table_id,currency) values($1,$2,$3,'VND'),($4,$2,null,'VND'),($5,$6,null,'VND')",[bill,c,table,online,foreign,other]);
  const actor=n=>db.query("select set_config('request.jwt.claim.sub',$1,false)",[id(n)]);
  const order=target=>db.query("select rp_private.command($1,$2,'order_create',$3) result",[c,crypto.randomUUID(),{reorder_bill:target,table:'1',check:'Общий счёт',lang:'ru',items:[{id:dish,quantity:2,note:'Без лука'}],send:true}]);
  const close=(target,request=crypto.randomUUID(),version=0)=>db.query('select public.rp_bill_close_without_print($1,$2,$3) result',[c,request,{bill_id:target,version}]);
  await actor(2);
  for(const b of [bill,online]){
   assert.equal((await order(b)).rows[0].result.bill_id,b);
   assert.equal((await order(b)).rows[0].result.bill_id,b);
  }
  await assert.rejects(()=>order(foreign),/BILL_NOT_OPEN/);
  for(const n of [2,3,4,5]){await actor(n);await assert.rejects(()=>close(bill),/OWNER_REQUIRED/);}
  await actor(1);
  await assert.rejects(()=>close(foreign),/BILL_NOT_OPEN/);
  await assert.rejects(()=>close(bill,crypto.randomUUID(),99),/VERSION_CONFLICT/);
  const request=crypto.randomUUID();
  const first=(await close(bill,request)).rows[0].result;
  assert.deepEqual((await close(bill,request)).rows[0].result,first);
  assert.equal(first.closed_without_print,true);
  await assert.rejects(()=>close(bill,request,1),/REQUEST_ID_REUSED/);
  await assert.rejects(()=>order(bill),/BILL_NOT_OPEN/);
  await actor(6);await close(online);
  const marked=(await db.query('select closed_without_print,status from public.rp_bills where cafe_id=$1',[c])).rows;
  assert(marked.every(b=>b.closed_without_print&&b.status==='closed'));
  assert.equal((await db.query('select count(*)::int n from public.rp_payments')).rows[0].n,0);
  assert.equal((await db.query("select count(*)::int n from rp_private.lan_print_jobs where purpose='receipt'")).rows[0].n,0);
  const overview=(await db.query("select rp_private.admin_overview(now()-interval '1 day',now()+interval '1 day') result")).rows[0].result;
  assert.equal(overview.cafes.find(x=>x.id===c).stats.closed_without_print,2);
  await actor(1);
  const stats=(await db.query("select rp_private.owner_stats($1,now()-interval '1 day',now()+interval '1 day') result",[c])).rows[0].result;
  assert.equal(stats.closed_without_print,2);assert.equal(stats.closed_bills,2);assert.equal(stats.order_amount,560000);
  const history=(await db.query('select public.rp_bill_history($1,null) result',[c])).rows[0].result;
  assert(history.bills.every(b=>b.closed_without_print));
  console.log('PASS owner/admin close without printing, role/tenant denial, idempotent close, report/history, table and online reorders');
 }finally{await db.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
