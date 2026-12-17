begin;
create or replace function public.rp_subscription_notices() returns jsonb
language sql stable security definer set search_path='' as $notice$
 select coalesce(jsonb_agg(jsonb_build_object('id',c.id,'name',c.name,
   'days_left',f.until_day-(now() at time zone c.timezone)::date)
   order by f.until_day,c.name),'[]'::jsonb)
 from public.rp_cafes c join rp_private.cafe_features f on f.cafe_id=c.id
 where c.active and c.archived_at is null and f.enabled
   and f.until_day-(now() at time zone c.timezone)::date between 0 and 5
   and auth.uid() is not null and (
     exists(select 1 from public.rp_memberships m
       where m.user_id=auth.uid() and m.cafe_id=c.id and m.active)
     or exists(select 1 from rp_private.platform_admins a join auth.users u on u.id=a.user_id
       where a.user_id=auth.uid() and a.active and u.email_confirmed_at is not null and u.deleted_at is null))
$notice$;
revoke all on function public.rp_subscription_notices() from public,anon;
grant execute on function public.rp_subscription_notices() to authenticated;
notify pgrst,'reload schema';
commit;
