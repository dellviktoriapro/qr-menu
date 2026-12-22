begin;
set local lock_timeout='4s';
alter table public.rp_bills add column closed_without_print boolean not null default false;
alter table public.rp_bills add constraint rp_bills_without_print_closed_check check (not closed_without_print or status='closed');

create function public.rp_bill_close_without_print(c uuid,r uuid,b jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  bl public.rp_bills;
  rec rp_private.receipts;
  result jsonb;
begin
  perform 1 from public.rp_cafes where id=c for update;
  perform rp_private.require_member(c);
  if not rp_private.can_review_bills(c) then raise exception 'OWNER_REQUIRED' using errcode='42501'; end if;
  if r is null or b is null or jsonb_typeof(b)<>'object' then raise exception 'INVALID_COMMAND'; end if;
  select * into rec from rp_private.receipts where cafe_id=c and request_id=r;
  if found then
    if rec.actor_id<>auth.uid() or rec.action<>'bill_close_without_print' or rec.body<>b then raise exception 'REQUEST_ID_REUSED'; end if;
    return rec.result;
  end if;
  select * into bl from public.rp_bills where cafe_id=c and id=(b->>'bill_id')::uuid for update;
  if not found or bl.status<>'open' then raise exception 'BILL_NOT_OPEN'; end if;
  if b->>'version' is null or bl.version<>(b->>'version')::bigint then raise exception 'VERSION_CONFLICT' using errcode='40001'; end if;
  -- Close exactly the existing bill, without recording a payment or invoking any print route.
  update public.rp_bills set status='closed',closed_at=clock_timestamp(),version=version+1,closed_without_print=true where cafe_id=c and id=bl.id;
  result:=jsonb_build_object('ok',true,'bill_id',bl.id,'request_id',r,'closed_without_print',true);
  insert into rp_private.receipts(cafe_id,request_id,actor_id,action,body,result) values(c,r,auth.uid(),'bill_close_without_print',b,result);
  return result;
end $$;
revoke all on function public.rp_bill_close_without_print(uuid,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.rp_bill_close_without_print(uuid,uuid,jsonb) to authenticated;

-- Count these bills by their actual closure time, independently of recorded payments.
do $patch$
declare
  ddl text;
  old text;
begin
  ddl:=pg_get_functiondef('rp_private.owner_stats(uuid,timestamptz,timestamptz)'::regprocedure);
  old:=$old$'closed_bills',($old$;
  if strpos(ddl,old)=0 then raise exception 'OWNER_STATS_CHANGED'; end if;
  execute replace(ddl,old,$new$'closed_without_print',(select count(*) from public.rp_bills where cafe_id=c and deleted_at is null and closed_without_print and closed_at>=f and closed_at<t),
  'closed_bills',($new$);

  ddl:=pg_get_functiondef('rp_private.admin_overview(timestamptz,timestamptz)'::regprocedure);
  old:=$old$'stats',jsonb_build_object('orders',$old$;
  if strpos(ddl,old)=0 then raise exception 'ADMIN_STATS_CHANGED'; end if;
  execute replace(ddl,old,$new$'stats',jsonb_build_object('closed_without_print',(select count(*) from public.rp_bills bl where bl.cafe_id=c.id and bl.deleted_at is null and bl.closed_without_print and bl.closed_at>=f and bl.closed_at<t),'orders',$new$);
end $patch$;
-- A reorder must point to an existing open bill, including when the table has
-- already been closed or reused since the waiter opened the picker.
do $patch$
declare
  ddl text := pg_get_functiondef('rp_private.command(uuid,uuid,text,jsonb)'::regprocedure);
  old text := $old$if b->>'online_bill' is not null then$old$;
begin
  if strpos(ddl,old)=0 then raise exception 'ORDER_CREATE_CHANGED'; end if;
  execute replace(ddl,old,$new$if b->>'reorder_bill' is not null then
    select * into bill from public.rp_bills where cafe_id=c and id=(b->>'reorder_bill')::uuid and status='open' for update;
    if not found then raise exception 'BILL_NOT_OPEN'; end if;
    if m.role='waiter' and exists(select from public.rp_orders where cafe_id=c and bill_id=bill.id and waiter_id is distinct from auth.uid()) then raise exception 'BILL_NOT_ASSIGNED'; end if;
    bid:=bill.id;
  elsif b->>'online_bill' is not null then$new$);
end $patch$;
commit;
