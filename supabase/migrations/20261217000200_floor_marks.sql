begin;
create table rp_private.floor_marks(
 cafe_id uuid not null, order_id uuid not null, station text not null check(station in ('kitchen','bar')),
 items jsonb not null, primary key(cafe_id,order_id,station),
 foreign key(cafe_id,order_id) references public.rp_orders(cafe_id,id) on delete cascade
);
alter table rp_private.floor_marks enable row level security;
create function public.rp_floor_marks(c uuid, ticket uuid default null, area text default null, marked boolean default null, lines jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare m public.rp_memberships;
begin
 m:=rp_private.require_member(c);
 if m.role not in ('owner','manager','waiter') then raise exception 'ROLE_DENIED';end if;
 if (public.rp_menu_features(c::text)->>'service_confirmation')::boolean is not true then return '{}';end if;
 if ticket is not null then
  perform 1 from public.rp_orders o join public.rp_bills b on b.id=o.bill_id and b.cafe_id=c
   where o.cafe_id=c and o.id=ticket and o.status in ('cooking','ready') and b.status='open' for update of o;
  if not found or marked is null or lines is null or lines is distinct from
   (select jsonb_object_agg(i.id,i.quantity) from public.rp_order_items i where i.cafe_id=c and i.order_id=ticket and i.station=area and i.cancelled_at is null)
   then raise exception 'VERSION_CONFLICT';end if;
  if marked then
   insert into rp_private.floor_marks values(c,ticket,area,lines)
    on conflict(cafe_id,order_id,station) do update set items=excluded.items;
  else
   delete from rp_private.floor_marks where cafe_id=c and order_id=ticket and station=area;
  end if;
 end if;
 return coalesce((select jsonb_object_agg(f.order_id::text||':'||f.station,f.items)
  from rp_private.floor_marks f join public.rp_orders o on o.id=f.order_id and o.cafe_id=c
  join public.rp_bills b on b.id=o.bill_id and b.cafe_id=c
  where f.cafe_id=c and o.status in ('cooking','ready') and b.status='open'),'{}');
end $$;
revoke all on function public.rp_floor_marks(uuid,uuid,text,boolean,jsonb) from public,anon;
grant execute on function public.rp_floor_marks(uuid,uuid,text,boolean,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
