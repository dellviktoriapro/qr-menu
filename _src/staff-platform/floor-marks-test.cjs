// Isolated database. The two calls represent waiters viewing the same open bill.
const {PGlite}=require(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const db=new PGlite();
 const [c,ticket,dish,drink]=Array.from({length:4},()=>crypto.randomUUID());
 try{
 await db.exec(`create role anon;create role authenticated;create schema rp_private;
 create table rp_memberships(role text);
 create function rp_private.require_member(uuid) returns rp_memberships language sql as $$select 'waiter'::text$$;
 create function rp_menu_features(text) returns jsonb language sql as $$select '{"service_confirmation":true}'::jsonb$$;
 create table rp_orders(cafe_id uuid,id uuid,bill_id uuid,status text,unique(cafe_id,id));
 create table rp_bills(cafe_id uuid,id uuid,status text);
 create table rp_order_items(cafe_id uuid,order_id uuid,id uuid,station text,quantity int,cancelled_at timestamp);
 insert into rp_orders values('${c}','${ticket}','${ticket}','cooking');
 insert into rp_bills values('${c}','${ticket}','open');
 insert into rp_order_items values('${c}','${ticket}','${dish}','kitchen',1,null),('${c}','${ticket}','${drink}','bar',1,null);`);
 await db.exec(fs.readFileSync(__dirname+'/../../supabase/migrations/20261217000200_floor_marks.sql','utf8'));
 const mark=(area,on,id)=>db.query('select rp_floor_marks($1,$2,$3,$4,$5)',[c,ticket,area,on,JSON.stringify({[id]:1})]);
 const read=async()=> (await db.query('select rp_floor_marks($1) as marks',[c])).rows[0].marks;
 await mark('bar',true,drink);await mark('kitchen',true,dish);
 assert.equal(Object.keys(await read()).length,2);
 await mark('bar',false,drink);assert.deepEqual(await read(),{[ticket+':kitchen']:{[dish]:1}});
 await db.exec("update rp_order_items set quantity=2 where station='kitchen'");
 await assert.rejects(mark('kitchen',true,dish),/VERSION_CONFLICT/);
 assert.equal((await db.query('select status from rp_orders')).rows[0].status,'cooking');
 await db.exec("update rp_bills set status='closed'");
 assert.deepEqual(await read(),{});
 console.log('PASS shared marks, undo, stale change, order status and closed bill')
 }finally{await db.close()}
})();
