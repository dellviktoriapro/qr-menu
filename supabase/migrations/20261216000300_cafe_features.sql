begin;
create table rp_private.cafe_features(
 cafe_id uuid primary key references public.rp_cafes(id),
 enabled boolean not null default true,
 until_day date,
 kitchen boolean not null default true,
 service_confirmation boolean not null default false,
 online boolean not null default true,
 booking boolean not null default true,
 split boolean not null default true,
 revision bigint not null default 1
);
alter table rp_private.cafe_features enable row level security;

create function public.rp_admin_features(c uuid, settings jsonb default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare row_data rp_private.cafe_features;
begin
 perform rp_private.require_admin();
 perform 1 from public.rp_cafes where id=c for update;
 if not found then raise exception 'CAFE_NOT_FOUND';end if;
 insert into rp_private.cafe_features(cafe_id) values(c) on conflict do nothing;
 select * into row_data from rp_private.cafe_features where cafe_id=c;
 if settings is not null then
   if (settings->>'revision')::bigint is distinct from row_data.revision then raise exception 'VERSION_CONFLICT';end if;
   update rp_private.cafe_features set
    enabled=(settings->>'enabled')::boolean,until_day=nullif(settings->>'until_day','')::date,
    kitchen=(settings->>'kitchen')::boolean,service_confirmation=(settings->>'service_confirmation')::boolean,
    online=(settings->>'online')::boolean,booking=(settings->>'booking')::boolean,
    split=(settings->>'split')::boolean,revision=revision+1 where cafe_id=c returning * into row_data;
 end if;
 return to_jsonb(row_data);
end $$;

create function public.rp_menu_features(venue text) returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object(
  'enabled',c.active and c.archived_at is null and coalesce(f.enabled,true)
    and (f.until_day is null or f.until_day >= (now() at time zone c.timezone)::date),
  'online',coalesce(f.online,true),'booking',coalesce(f.booking,true),
  'kitchen',coalesce(f.kitchen,true),'service_confirmation',coalesce(f.service_confirmation,false),
  'split',coalesce(f.split,true))
 from public.rp_cafes c left join rp_private.cafe_features f on f.cafe_id=c.id
 where c.id::text=venue or c.slug=venue order by (c.id::text=venue) desc limit 1
$$;

-- Existing bills can still be settled after expiry.
create function rp_private.check_order_access() returns trigger
language plpgsql security definer set search_path='' as $$
declare flags jsonb := public.rp_menu_features(new.cafe_id::text);
begin
 if (flags->>'enabled')::boolean is not true then raise exception 'SUBSCRIPTION_INACTIVE';end if;
 if tg_table_name='web_orders' and to_jsonb(new)->>'channel'='online' and not (flags->>'online')::boolean then raise exception 'ONLINE_DISABLED';end if;
 return new;
end $$;
create trigger subscription_orders before insert on public.rp_orders for each row execute function rp_private.check_order_access();
create trigger subscription_web before insert on rp_private.web_orders for each row execute function rp_private.check_order_access();
create trigger subscription_guest before insert on rp_private.guest_submissions for each row execute function rp_private.check_order_access();
revoke all on function public.rp_admin_features(uuid,jsonb),public.rp_menu_features(text),rp_private.check_order_access() from public,anon,authenticated;
grant execute on function public.rp_admin_features(uuid,jsonb) to authenticated;
grant execute on function public.rp_menu_features(text) to authenticated,anon;
commit;
