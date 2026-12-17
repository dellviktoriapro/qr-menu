begin;
alter table public.rp_bills add column split_checks jsonb;

-- Close the parent once. Any validation error rolls the close and request receipt back.
create function public.rp_bill_issue_split(c uuid,r uuid,b jsonb) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  result jsonb;
  parts jsonb := b->'split_checks';
  target uuid := (b->>'bill_id')::uuid;
begin
  result := public.rp_bill_issue(c,r,b);
  if exists(select from public.rp_bills where cafe_id=c and id=target and split_checks is not null) then
    return result;
  end if;
  if jsonb_typeof(parts) is distinct from 'array' or jsonb_array_length(parts)<2
     or exists(select from jsonb_array_elements(parts) g where jsonb_typeof(g)<>'array' or jsonb_array_length(g)=0)
  then raise exception 'INVALID_SPLIT'; end if;

  if exists(
    with expected as (
      select i.id,i.quantity,i.unit_price_minor
      from public.rp_orders o join public.rp_order_items i on i.order_id=o.id and i.cafe_id=c
      where o.cafe_id=c and o.bill_id=target and o.status<>'cancelled' and i.cancelled_at is null
    ), assigned as (
      select item->>'id' id, sum((item->>'qty')::integer) qty,
        min((item->>'price')::bigint) lo,max((item->>'price')::bigint) hi,
        bool_and(coalesce(jsonb_typeof(item->'qty')='number' and (item->>'qty') ~ '^[1-9][0-9]{0,2}$'
          and jsonb_typeof(item->'price')='number' and (item->>'price') ~ '^[0-9]+$',false)) valid
      from jsonb_array_elements(parts) g cross join lateral jsonb_array_elements(g) item
      group by item->>'id'
    )
    select from expected e full join assigned a on e.id::text=a.id
    where e.id is null or a.id is null or not a.valid or a.qty<>e.quantity
      or e.unit_price_minor is null or a.lo<>e.unit_price_minor or a.hi<>e.unit_price_minor
  ) then raise exception 'SPLIT_MISMATCH'; end if;
  update public.rp_bills set split_checks=parts where cafe_id=c and id=target;
  return result;
end $$;
revoke all on function public.rp_bill_issue_split(uuid,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.rp_bill_issue_split(uuid,uuid,jsonb) to authenticated;
commit;
