begin;
set local lock_timeout='4s';

-- No historical orders are rewritten. The existing private web submission
-- remains the single source of the phone for newly accepted orders.
create index if not exists rp_web_contact_window
 on rp_private.web_orders(cafe_id, phone, created_at desc);
create index if not exists rp_web_order_link
 on rp_private.web_orders(cafe_id, order_id) where order_id is not null;

do $migration$
declare
  fn regprocedure;
  source text;
  clean text;
begin
  foreach fn in array array[
    'public.rp_prepare_incoming(uuid,uuid,jsonb)'::regprocedure,
    'public.rp_web_accept(uuid,uuid,text,boolean)'::regprocedure
  ] loop
    source := pg_get_functiondef(fn);
    clean := replace(source,$old$||case when w.phone is not null then ' · '||w.phone else '' end$old$,'');
    clean := replace(clean,$old$||' · '||w.phone$old$,'');
    if source=clean or strpos(clean,'||w.phone')>0 then
      raise exception 'CONTACT_CONTRACT_CHANGED %', fn;
    end if;
    execute clean;
  end loop;
end $migration$;

-- No contact lookup by arbitrary phone or by closed ticket.
create or replace function public.rp_open_contact(c uuid, ticket uuid)
returns text language plpgsql security definer set search_path='' as $$
declare
  m public.rp_memberships;
  result text;
begin
  m:=rp_private.require_member(c);
  if m.role not in ('owner','manager','waiter') or
     (public.rp_menu_features(c::text)->>'enabled')::boolean is not true
  then raise exception 'ROLE_DENIED' using errcode='42501'; end if;
  select w.phone into result
    from public.rp_orders o
    join public.rp_bills b on b.cafe_id=o.cafe_id and b.id=o.bill_id
    join rp_private.web_orders w on w.cafe_id=o.cafe_id and w.order_id=o.id
   where o.cafe_id=c and o.id=ticket and b.status='open' and o.status<>'cancelled'
     and w.channel='online' and w.accepted_at is not null and w.rejected_at is null
     and (m.role in ('owner','manager') or o.waiter_id=auth.uid())
   limit 1;
  return result;
end $$;
revoke all on function public.rp_open_contact(uuid,uuid) from public,anon,authenticated;
grant execute on function public.rp_open_contact(uuid,uuid) to authenticated;

-- Flag a second submission from the same contact. A network retry with the
-- same ID never creates a second row. Reorders remain possible after review.
do $migration$
declare
  source text := pg_get_functiondef('public.rp_web_pending(uuid)'::regprocedure);
  marker text := $old$'phone',w.phone,$old$;
begin
  if strpos(source,marker)=0 or strpos(source,'repeat_contact')>0 then
    raise exception 'PENDING_CONTRACT_CHANGED';
  end if;
  execute replace(source,marker,marker||$new$
    'repeat_contact',w.channel='online' and exists(
      select 1 from rp_private.web_orders prev
      where prev.cafe_id=w.cafe_id and prev.phone=w.phone and prev.id<>w.id
      and prev.created_at between w.created_at-interval '15 minutes' and w.created_at
    ),$new$);
end $migration$;
-- The UI only offers payment QR changes to owners. Enforce this on
-- prepare, commit and removal, including calls from older clients.
do $migration$
declare
 source text:=pg_get_functiondef('rp_private.staff_gateway_single_role(text,jsonb)'::regprocedure);
 marker text:=$old$elsif a='asset_prepare' then$old$;
begin
 if strpos(source,marker)=0 then raise exception 'STAFF_CONTRACT_CHANGED'; end if;
 execute replace(source,marker,$new$
 elsif m.role is distinct from 'owner' and (
    (a in ('asset_prepare','asset_remove') and b->>'kind'='payment')
    or (a='asset_commit' and exists(
      select 1 from rp_private.qr_uploads qr_check where qr_check.id=(b->>'upload_id')::uuid and qr_check.kind='payment'
    ))
 ) then raise exception 'ROLE_DENIED' using errcode='42501';
 elsif a='asset_prepare' then$new$);
end $migration$;
notify pgrst,'reload schema';
commit;
