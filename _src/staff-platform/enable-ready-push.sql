-- Background notification when a kitchen/bar station completes an order.
-- Apply separately after verifying the deployed push schema; never replay old migrations.
begin;
alter table rp_private.push_events drop constraint push_events_source_check;
alter table rp_private.push_events add constraint push_events_source_check check(source in ('web','guest','test','ready'));
alter table rp_private.push_events drop constraint push_events_kind_check;
alter table rp_private.push_events add constraint push_events_kind_check check(kind in ('new','online','overdue','test','ready'));

-- A delayed notification is discarded once the station has been served or undone.
create or replace function rp_private.push_pending(src text,i uuid) returns boolean
language sql stable security definer set search_path='' as $$
select case
 when src='test' then true
 when src='web' then exists(select 1 from rp_private.web_orders where id=i and accepted_at is null and rejected_at is null)
 when src='guest' then exists(select 1 from rp_private.guest_submissions where id=i and accepted_at is null and rejected_at is null)
 when src='ready' then exists(
  select 1 from public.rp_order_events e join public.rp_orders o on o.id=e.order_id and o.cafe_id=e.cafe_id
  where e.id=i and o.status in ('cooking','ready') and e.payload->>'station' in ('kitchen','bar')
  and exists(select 1 from public.rp_order_items x where x.cafe_id=e.cafe_id and x.order_id=e.order_id and x.station=e.payload->>'station' and x.cancelled_at is null and x.served_at is null)
  and not exists(select 1 from public.rp_order_items x where x.cafe_id=e.cafe_id and x.order_id=e.order_id and x.station=e.payload->>'station' and x.cancelled_at is null and x.served_at is null and x.ready_at is null))
 else false end;
$$;
create or replace function rp_private.push_station_ready() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.event_type in ('station_ready','item_ready') and rp_private.push_pending('ready',new.id) then
  perform rp_private.push_enqueue(new.cafe_id,'ready',new.id,'ready');
  perform rp_private.push_wake();
 end if;
 return new;
end $$;
revoke all on function rp_private.push_station_ready() from public,anon,authenticated;
drop trigger if exists rp_push_station_ready on public.rp_order_events;
create constraint trigger rp_push_station_ready after insert on public.rp_order_events
deferrable initially deferred for each row execute function rp_private.push_station_ready();
commit;
