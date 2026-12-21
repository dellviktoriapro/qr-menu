// Run against an isolated database, never a live cafe.
const { PGlite } = require(process.env.PGLITE_MODULE || '@electric-sql/pglite');
const assert = require('node:assert/strict');
const migration = (name) =>
  require('node:fs').readFileSync(__dirname + '/../../supabase/migrations/' + name + '.sql', 'utf8');
(async () => {
  const db = new PGlite();
  const id = '11111111-1111-4111-8111-111111111111';
  await db.exec(`create schema rp_private;
 create function rp_private.require_admin() returns void language sql as $$select 1$$;
 create table rp_cafes(id uuid primary key,slug text,active boolean,archived_at timestamp,timezone text);
 insert into rp_cafes values('${id}','sun-sea',true,null,'UTC');`);
  await db.exec(
    migration('20261216000300_cafe_features').split('create function rp_private.check_order_access')[0] +
      'commit;',
  );
  await db.exec(migration('20261217000300_receipt_qr'));
  const flags = async () => (await db.query("select rp_menu_features('sun-sea') as f")).rows[0].f;
  const save = async (settings) =>
    (await db.query('select rp_admin_features($1,$2) as f', [id, settings ? JSON.stringify(settings) : null]))
      .rows[0].f;
  assert.equal((await flags()).receipt_qr, true);
  const off = await save({ ...(await save()), receipt_qr: false });
  assert.equal((await flags()).receipt_qr, false);
  delete off.receipt_qr;
  const legacy = await save(off);
  assert.equal(legacy.receipt_qr, false);
  await save({ ...legacy, receipt_qr: true });
  assert.equal((await flags()).receipt_qr, true);
  await db.exec(`create role authenticated;create role anon;create schema auth;
 create function auth.uid() returns uuid language sql as $$select '${id}'::uuid$$;
 create table rp_memberships(cafe_id uuid,user_id uuid,active boolean,role text);
 insert into rp_memberships values('${id}','${id}',true,'owner');
 create or replace function rp_private.require_admin() returns void language plpgsql as $$begin raise exception 'NO_ADMIN';end$$;
 create function rp_web_menu(text) returns boolean language sql as $$select c.slug in ('sun-sea','chez-oanh-test') from public.rp_cafes c$$;
 create function rp_web_submit(text,uuid,text,text,jsonb) returns boolean language sql as $$select rp_cafes.slug in ('sun-sea','chez-oanh-test') from public.rp_cafes$$;`);
  await db.exec(migration('20261217000400_menu_profiles'));
  const write = (rev) =>
    db.query('select rp_save_menu_profile($1,$2,$3) as result', [
      id,
      JSON.stringify({ name: 'Demo', start: '08:00', end: '22:00', icons: ['wifi'] }),
      rev,
    ]);
  assert.equal((await write(0)).rows[0].result.info.name, 'Demo');
  await assert.rejects(write(0), /VERSION_CONFLICT/);
  const skin = (rev) => db.query("select rp_save_menu_skin($1,'{}',$2)", [id, rev]);
  await assert.rejects(skin(0), /NO_ADMIN/);
  await db.exec('update rp_memberships set active=false');
  await assert.rejects(write(1), /NO_ADMIN/);
  await db.exec("update rp_memberships set active=true,role='waiter'");
  await assert.rejects(write(1), /NO_ADMIN/);
  await db.exec('update rp_cafes set active=false');
  assert.equal((await db.query("select rp_menu_profile('sun-sea') as profile")).rows[0].profile, null);
  await db.close();
  console.log('PASS menu profile, conflict, owner role, pause');
})().catch((e) => {
  console.error(e.message);
  process.exitCode = 1;
});
