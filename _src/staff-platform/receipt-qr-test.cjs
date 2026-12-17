// Run against an isolated database, never a live cafe.
const {PGlite}=require(process.env.PGLITE_MODULE||'@electric-sql/pglite');
const assert=require('node:assert/strict');
const migration=name=>require('node:fs').readFileSync(__dirname+'/../../supabase/migrations/'+name+'.sql','utf8');
(async()=>{
 const db=new PGlite();
 const id='11111111-1111-4111-8111-111111111111';
 await db.exec(`create schema rp_private;
 create function rp_private.require_admin() returns void language sql as $$select 1$$;
 create table rp_cafes(id uuid primary key,slug text,active boolean,archived_at timestamp,timezone text);
 insert into rp_cafes values('${id}','sun-sea',true,null,'UTC');`);
 await db.exec(migration('20261216000300_cafe_features').split('create function rp_private.check_order_access')[0]+'commit;');
 await db.exec(migration('20261217000300_receipt_qr'));
 const flags=async()=> (await db.query("select rp_menu_features('sun-sea') as f")).rows[0].f;
 const save=async settings=>(await db.query('select rp_admin_features($1,$2) as f',[id,settings?JSON.stringify(settings):null])).rows[0].f;
 assert.equal((await flags()).receipt_qr,true);
 const off=await save({...await save(),receipt_qr:false});
 assert.equal((await flags()).receipt_qr,false);
 delete off.receipt_qr;
 const legacy=await save(off);
 assert.equal(legacy.receipt_qr,false);
 await save({...legacy,receipt_qr:true});
 assert.equal((await flags()).receipt_qr,true);
 await db.close();
 console.log('PASS QR default, off, legacy settings, on');
})().catch(e=>{console.error(e.message);process.exitCode=1});
