const fs = require('node:fs');
const assert = require('node:assert/strict');
const { PGlite } = require(process.env.PGLITE_MODULE || '@electric-sql/pglite');
(async () => {
 const db = new PGlite();
 try {
  await db.exec(`create role anon;create role authenticated;create role service_role;
   create schema auth;
   create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,deleted_at timestamptz);
   create function auth.uid() returns uuid language sql as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;`);
  for (const file of [
   '20261106081656_foundation_baseline.sql',
   '20261106081658_staff_commands.sql',
   '20261106173839_cafe_design_preference.sql',
   '20261222000200_glass_themes.sql',
   '20261222000300_coastal_themes.sql'
  ]) await db.exec(fs.readFileSync('supabase/migrations/' + file,'utf8'));
  const cafe = '00000000-0000-4000-8000-000000000010';
  const owner = '00000000-0000-4000-8000-000000000002';
  const waiter = '00000000-0000-4000-8000-000000000001';
  await db.query('insert into auth.users(id) values($1),($2)',[owner,waiter]);
  await db.query("insert into rp_cafes(id,slug,name) values($1,'demo','Fixture')",[cafe]);
  await db.query("insert into rp_memberships(cafe_id,user_id,role,display_name) values($1,$2,'owner','Owner'),($1,$3,'waiter','Waiter')",[cafe,owner,waiter]);
  await db.query("select set_config('request.jwt.claim.sub',$1,false)",[owner]);
  const save = theme => db.query("select rp_private.set_cafe_design($1,gen_random_uuid(),jsonb_build_object('design',$2::text))",[cafe,theme]);
  for (const theme of ['pine','glass-pine','glass-olive','glass-aqua','glass-wine','glass-rose','glass-sea-light','glass-sea-dark','glass-coast-light','glass-coast-dark']) {
   await save(theme);
   assert.equal((await db.query('select design from rp_cafes where id=$1',[cafe])).rows[0].design,theme);
  }
  await assert.rejects(save('unknown'), /INVALID_DESIGN/);
  await db.query("select set_config('request.jwt.claim.sub',$1,false)",[waiter]);
  await assert.rejects(save('glass-pine'), /ROLE_DENIED/);
  console.log('PASS glass theme persistence, legacy compatibility, unknown and unauthorized values');
 } finally { await db.close(); }
})().catch(error=>{console.error(error);process.exitCode=1});
