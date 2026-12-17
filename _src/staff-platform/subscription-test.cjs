const {PGlite}=require(process.env.PGLITE_MODULE),assert=require('node:assert/strict');
(async()=>{const db=new PGlite();
await db.exec(`create role anon;create role authenticated;create schema auth;create schema rp_private;
create function auth.uid() returns int language sql as $$select current_setting('test.uid')::int$$;
create table auth.users(id int,email_confirmed_at timestamp,deleted_at timestamp);
create table rp_private.platform_admins(user_id int,active boolean);
create table rp_cafes(id int,name text,active boolean,archived_at timestamp,timezone text);
create table rp_private.cafe_features(cafe_id int,enabled boolean,until_day date);
create table rp_memberships(user_id int,cafe_id int,active boolean);
insert into auth.users values(1,now(),null);insert into rp_private.platform_admins values(1,true);
insert into rp_cafes select i,'Cafe',true,null,'UTC' from generate_series(1,5)i;
insert into rp_private.cafe_features values(1,true,current_date+5),(2,true,current_date),(3,true,current_date+6),(4,true,current_date-1),(5,true,null);
insert into rp_memberships values(2,1,true),(3,1,false);set timezone='UTC';`);
await db.exec(require('fs').readFileSync('supabase/migrations/20261217000100_subscription_notices.sql','utf8'));
for(let [id,len] of [[1,2],[2,1],[3,0],[4,0]]){await db.exec('set test.uid='+id);assert.equal((await db.query('select rp_subscription_notices() a')).rows[0].a.length,len)}
console.log('PASS expiry dates and membership');await db.close()})()
