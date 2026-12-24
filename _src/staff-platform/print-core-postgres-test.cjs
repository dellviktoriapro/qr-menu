const fs=require('node:fs'),assert=require('node:assert/strict');const{PGlite}=require(process.env.PGLITE_MODULE);
(async()=>{const db=new PGlite();await db.exec(`create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);create function auth.uid() returns uuid language sql as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;`);for(const f of ['20261106081656_foundation_baseline.sql','20261106081658_staff_commands.sql'])await db.exec(fs.readFileSync('supabase/migrations/'+f,'utf8'));await db.exec('alter table public.rp_cafes add archived_at timestamptz');await db.exec(fs.readFileSync('supabase/migrations/20261128124648_lan_print_bridge.sql','utf8'));await db.exec(fs.readFileSync('supabase/migrations/20261128131638_test_print_without_live_orders.sql','utf8'));
let fixtures=fs.readFileSync('_src/staff-platform/owner-report-test.sql','utf8');fixtures=fixtures.slice(fixtures.indexOf('insert into auth.users'),fixtures.indexOf("select set_config('request.jwt.claim.sub'"));await db.exec(fixtures);const c='10000000-0000-4000-8000-000000000011',owner='00000000-0000-4000-8000-000000000011',waiter='00000000-0000-4000-8000-000000000012';await db.query("select set_config('request.jwt.claim.sub',$1,false)",[owner]);
 try {
 const sql = async (name) => db.exec(fs.readFileSync('supabase/migrations/'+name+'.sql','utf8'));
 await sql('20261124093649_issue_and_close_bill');
 await sql('20261216000100_split_checks');
 await db.exec(`create table rp_private.cafe_features(cafe_id uuid primary key,receipt_qr boolean);
  create table rp_private.cafe_settings(cafe_id uuid primary key,payment_path text);
  create table rp_private.member_profiles(cafe_id uuid,user_id uuid,tip_path text,deleted_at timestamptz);
  alter table public.rp_bills alter column table_id drop not null;`);
 // Isolate the transport from the unchanged guest assembler and expose the
 // real staff command under its public operational wrapper.
 await db.exec(`create function public.rp_operational_command(c uuid,r uuid,a text,b jsonb) returns jsonb
  language sql as $$select public.rp_command(c,r,a,b)$$;
 create function public.rp_prepare_incoming(c uuid,r uuid,b jsonb) returns jsonb
  language plpgsql as $$begin
    update public.rp_orders set status='cooking',sent_at=now() where cafe_id=c and id=(b->>'order')::uuid;
    return jsonb_build_object('order_ids',jsonb_build_array(b->>'order'));
  end$$;`);
 await sql('20261224000100_core_print');
 const row=async(q,params=[]) => (await db.query(q,params)).rows[0];
 const bill='40000000-0000-4000-8000-000000000011';
 const actor=id=>db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);
 const route={purpose:'receipt',label:'Bar',host:'192.168.1.201',port:9100,paper_width:80,enabled:true};
 const issue=async(r,body,direct=false,codes=[]) => (await row('select public.rp_issue_and_print($1,$2,$3,$4,$5) result',[c,r,body,direct,JSON.stringify(codes)])).result;
 const poll=async token=>(await row('select public.rp_core_poll($1) result',[token])).result;
 const open=async()=>db.query("update public.rp_bills set status='open',closed_at=null,version=0,split_checks=null where id=$1",[bill]);
 const body={bill_id:bill,version:0};
 await open();
 const first=crypto.randomUUID();
 assert.equal((await issue(first,body)).mode,'browser');
 await db.query('select public.rp_lan_printers($1,$2)',[c,[{...route,purpose:'kitchen',host:'192.168.1.200',enabled:false},route]]);
 assert.equal((await issue(first,body)).mode,'browser');
 await open();
 const request=crypto.randomUUID();
 await assert.rejects(issue(request,body),/BRIDGE_OFFLINE/);
 assert.equal((await row('select status from public.rp_bills where id=$1',[bill])).status,'open');
 const token=(await row('select public.rp_print_bridge_pair($1) result',[c])).result.token;
 await db.query("select public.rp_print_bridge_poll($1)",[token]);
 await assert.rejects(issue(request,body),/BRIDGE_OFFLINE/);
 assert.deepEqual(await poll(token),[]);
 const line=await row('select id,unit_price_minor as price,1 qty from public.rp_order_items where cancelled_at is null limit 1');
 const split={...body,split_checks:[[line],[line]]};
 await assert.rejects(issue(request,{...body,split_checks:[[line]]}),/INVALID_SPLIT/);
 await assert.rejects(issue(request,split,false,['https://invalid.example/']),/INVALID_QR/);
 const path=c+'/payment/'+owner+'/'+crypto.randomUUID();
 await db.query("insert into rp_private.cafe_settings values($1,$2)",[c,path]);
 const signed='https://vppgtrbewgqigfinknex.supabase.co/storage/v1/object/sign/restaurant-qr/'+path+'?token=stub-token';
 await actor(waiter);
 await db.query("update public.rp_orders set waiter_id=$1 where cafe_id=$2",[owner,c]);
 await assert.rejects(issue(request,split,true),/BILL_NOT_ASSIGNED/);
 await db.query("update public.rp_orders set waiter_id=$1 where cafe_id=$2",[waiter,c]);
 await actor(owner);
 const job=await issue(request,split,false,[signed]);
 assert.equal(job.mode,'bridge');
 assert.equal((await issue(request,split,true)).mode,'existing');
 assert.equal((await issue(request,split)).job_id,job.job_id);
 const pending=await poll(token);
 assert.equal(pending.length,1);
 assert.equal(pending[0].payload.codes[0].kind,'payment');
 assert.deepEqual(pending[0].payload.pages.map(a=>a[0].qty),[1,1]);
 assert.equal(pending[0].payload.pages[0][0].price,100000);
 assert.deepEqual(await poll(token),[]);
 const status=async job=>(await row('select public.rp_print_status($1,$2) st',[c,job.job_id])).st;
 assert.equal(await status(job),'leased');
 await actor(waiter);
 await assert.rejects(status(job),/JOB_NOT_FOUND/);
 await actor(owner);
 await open();
 await db.query('update public.rp_bills set table_id=null where id=$1',[bill]);
 const id=crypto.randomUUID();
 const device=await issue(id,body,true);
 assert.equal(device.mode,'device');
 assert.equal(device.printer.host,route.host);
 assert.equal(device.payload.table,null);
 assert.equal(device.printer.paper_width,80);
 assert.equal(device.payload.items,undefined);
 assert.equal((await row("select count(*)::int n from rp_private.receipts where result ? 'lease' or result ? 'payload'")).n,0);
 assert.equal(device.payload.pages[0][0].qty,2);
 await assert.rejects(issue(id,{...body,version:42},true),/REQUEST_ID_REUSED/);
 const retry=await issue(id,body,true);
 assert.equal(retry.mode,'existing');
 assert(!retry.lease && !retry.payload);
 assert.deepEqual(await poll(token),[]);
 const ack=lease=>db.query("select public.rp_device_print_ack($1,$2,$3,'sent')",[c,device.job_id,lease]);
 await assert.rejects(ack(crypto.randomUUID()),/PRINT_LEASE_EXPIRED/);
 await actor(waiter);
 await assert.rejects(ack(device.lease),/PRINT_LEASE_EXPIRED/);
 await actor(owner);
 await ack(device.lease);
 assert.equal(await status(device),'sent');
 await assert.rejects(ack(device.lease),/PRINT_LEASE_EXPIRED/);
 assert.equal((await issue(id,body,true)).state,'sent');
 await assert.rejects(issue(crypto.randomUUID(),body,true),/BILL_NOT_OPEN/);
 await open();
 await db.query('update rp_private.lan_printers set enabled=false');
 await assert.rejects(issue(crypto.randomUUID(),body,true),/ENABLE_RECEIPT_PRINTER/);
 assert.equal((await row("select count(*)::int n from rp_private.lan_print_jobs")).n,2);
 await db.query("update rp_private.lan_printers set enabled=true where purpose='kitchen'");
 const order=(await row("select id from public.rp_orders where cafe_id=$1 limit 1",[c])).id;
 await db.query("update public.rp_orders set status='accepted' where id=$1",[order]);
 await db.query("insert into public.rp_order_items(cafe_id,order_id,name_snapshot,station,quantity,unit_price_minor) values($1,$2,'{}','bar',1,88888)",[c,order]);
 const ticketRequest=crypto.randomUUID();
 const accept=async (direct=true)=> (await row("select public.rp_accept_and_print($1,$2,'prepare_incoming',$3,$4) result",[c,ticketRequest,{order},direct])).result;
 const ticket=(await accept()).print_jobs[0];
 assert.equal(ticket.mode,'device');
 assert.equal(ticket.printer.host,'192.168.1.200');
 assert.equal(ticket.payload.items.length,1);
 assert.equal(ticket.payload.items[0].qty,2);
 assert(!('price' in ticket.payload.items[0]));
 assert.equal(ticket.payload.table,'Online');
 assert.equal((await accept()).print_jobs[0].mode,'existing');
 assert.deepEqual(await poll(token),[]);
 assert.equal((await row("select count(*)::int n from rp_private.lan_print_jobs where purpose='kitchen'")).n,1);
 await db.query("select public.rp_device_print_ack($1,$2,$3,'sent')",[c,ticket.job_id,ticket.lease]);
 assert.equal(await status(ticket),'sent');
 assert.equal((await row("select status from public.rp_bills where id=$1",[bill])).status,'open');
 // A new manually entered round has a separate order id. The same waiter
 // button takes the normal command path and keeps the bill open.
 const second=crypto.randomUUID();
 await db.query("insert into public.rp_orders(id,cafe_id,bill_id,check_id,waiter_id,waiter_name_snapshot,status,request_id,number) select $1,cafe_id,bill_id,check_id,waiter_id,waiter_name_snapshot,'accepted',gen_random_uuid(),2 from public.rp_orders where id=$2",[second,order]);
 await db.query("insert into public.rp_order_items(cafe_id,order_id,name_snapshot,station,quantity,unit_price_minor) values($1,$2,'{}','kitchen',3,22222)",[c,second]);
 const nextRequest=crypto.randomUUID();
 const more=async(direct=true)=> (await row("select public.rp_accept_and_print($1,$2,'send',$3,$4) result",[c,nextRequest,{order_id:second,version:0},direct])).result;
 // Safari delegates this round to the paired phone. Use anon, just like the
 // receiver after the owner signs out. No second device may claim a copy.
 const extra=(await more(false)).print_jobs;
 assert.equal(extra.length,1);
 assert.equal(extra[0].mode,'bridge');
 assert.equal((await more(false)).print_jobs[0].mode,'existing');
 const station=require('../mobile/phone-station.js');
 await db.exec('set role anon');
 try{
  const sent=[];
  const receiver=station({
   active:()=>true,
   report:()=>{},
   send:async job=>{sent.push(job);return 'sent'},
   async rpc(name,args){
    if(name==='rp_core_poll')return poll(token);
    assert.equal(name,'rp_print_bridge_ack');
    await db.query('select public.rp_print_bridge_ack($1,$2,$3,$4)',[token,args.i,args.l,args.s]);
   }
  });
  try{await receiver.start();await receiver.start()}finally{receiver.stop()}
  assert.equal(sent.length,1);
  assert.equal(sent[0].purpose,'kitchen');
  assert.equal(sent[0].payload.items.length,1);
  assert.equal(sent[0].payload.items[0].qty,3);
 }finally{await db.exec('reset role')}
 assert.equal(await status(extra[0]),'sent');
 assert.equal((await row("select status from public.rp_orders where id=$1",[second])).status,'cooking');
 assert.equal((await row("select status from public.rp_bills where id=$1",[bill])).status,'open');
 await db.query("update public.rp_order_items set station='bar' where order_id=$1",[order]);
 await db.query("delete from rp_private.lan_print_jobs where purpose='kitchen'");
 assert.deepEqual((await accept()).print_jobs,[]);
 assert.deepEqual(await poll(token),[]);
 console.log('PASS atomic issue, single lease, split, online, tenant permissions, replay and rollback');
 } finally { await db.close() }
})().catch(e=>{console.error(e.stack,e.where);process.exitCode=1});
