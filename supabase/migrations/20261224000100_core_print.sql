-- Issue and route under the same cafe lock. Only the original response may
-- include a phone lease. A retry returns status, never another copy of the job.
begin;
set local lock_timeout='4s';
alter table rp_private.print_bridges add column core_seen timestamptz;
alter table rp_private.lan_print_jobs add column device_actor uuid;

-- A browser must not hand split checks to an older, single-check renderer.
create function public.rp_core_poll(t text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare jobs jsonb;
begin
 jobs:=public.rp_print_bridge_poll(t);
 update rp_private.print_bridges set core_seen=clock_timestamp()
 where token_hash=encode(sha256(convert_to(t,'UTF8')),'hex');
 return jobs;
end $$;

-- A phone leases exactly the bill just issued by this authenticated operator.
create function public.rp_issue_and_print(c uuid,r uuid,b jsonb,direct boolean default false,codes jsonb default '[]')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 bl public.rp_bills;
 route rp_private.lan_printers;
 issued jsonb;
 job rp_private.lan_print_jobs;
 payload jsonb;
 pages jsonb;
 links jsonb:='[]';
 link text;
 staff uuid;
 location text;
 old_result jsonb;
begin
 perform 1 from public.rp_cafes where id=c for update;
 perform rp_private.require_member(c);
 select rec.result into old_result from rp_private.receipts rec where rec.cafe_id=c and rec.request_id=r;
 -- Existing checks enforce actor, cafe, request body, version and validated quantities.
 if b ? 'split_checks' then
   issued:=public.rp_bill_issue_split(c,r,b);
 else
   issued:=public.rp_bill_issue(c,r,b);
 end if;
 if old_result is not null then
   if old_result ? 'job_id' then
     select * into job from rp_private.lan_print_jobs where cafe_id=c and id=(old_result->>'job_id')::uuid;
     return old_result || jsonb_build_object('mode','existing','state',
       case when job.state='leased' and job.lease_until<now() then 'uncertain' else coalesce(job.state,'uncertain') end);
   end if;
   return old_result || jsonb_build_object('mode','browser');
 end if;
 select * into route from rp_private.lan_printers where cafe_id=c and purpose='receipt' and enabled for share;
 if not found then
   if direct then raise exception 'ENABLE_RECEIPT_PRINTER';end if;
   return issued || jsonb_build_object('mode','browser');
 end if;
 if not rp_private.lan_host(route.host) or (direct and route.port<1024) then raise exception 'INVALID_LAN_TARGET';end if;
 if not coalesce(direct,false) and not exists(
   select from rp_private.print_bridges where cafe_id=c and core_seen>clock_timestamp()-interval '45 seconds'
 ) then raise exception 'BRIDGE_OFFLINE';end if;
 select * into strict bl from public.rp_bills where cafe_id=c and id=(b->>'bill_id')::uuid;
 select t.label into location from public.rp_tables t where t.cafe_id=c and t.id=bl.table_id;
 select o.waiter_id into staff from public.rp_orders o where o.cafe_id=c and o.bill_id=bl.id
   and o.status<>'cancelled' order by o.created_at,o.id limit 1;
 -- Never let a signed-in client choose a URL for the LAN computer to fetch.
 if jsonb_typeof(codes) is distinct from 'array' or jsonb_array_length(codes)>2 or octet_length(codes::text)>8192
 then raise exception 'INVALID_QR';end if;
 if codes<>'[]' and coalesce((select receipt_qr from rp_private.cafe_features where cafe_id=c),true) then
   for link in select jsonb_array_elements_text(codes) loop
     if link is null or link !~ '^https://vppgtrbewgqigfinknex\.supabase\.co/storage/v1/object/sign/restaurant-qr/[0-9a-f-]{36}/(payment|tip)/[0-9a-f-]{36}/[0-9a-f-]{36}\?token=[a-zA-Z0-9_.-]+$'
       or split_part(link,'/',9)<>c::text then raise exception 'INVALID_QR';end if;
     if exists(select from rp_private.cafe_settings where cafe_id=c and payment_path=split_part(split_part(link,'/restaurant-qr/',2),'?',1)) then
       links:=links||jsonb_build_array(jsonb_build_object('kind','payment','src',link));
     elsif exists(select from rp_private.member_profiles p join public.rp_memberships m on m.cafe_id=p.cafe_id and m.user_id=p.user_id
         where p.cafe_id=c and p.user_id=staff and p.deleted_at is null and m.active and p.tip_path=split_part(split_part(link,'/restaurant-qr/',2),'?',1)) then
       links:=links||jsonb_build_array(jsonb_build_object('kind','tip','src',link));
     end if;
   end loop;
 end if;
 -- Use the immutable snapshots and prices, including online bills without a table.
 with listed as (
   select i.id,o.created_at,jsonb_build_object('name',i.name_snapshot,'qty',i.quantity,
     'price',i.unit_price_minor,'note',i.note,'key',mi.external_key) item
   from public.rp_orders o join public.rp_order_items i on i.cafe_id=o.cafe_id and i.order_id=o.id
   left join public.rp_menu_items mi on mi.cafe_id=i.cafe_id and mi.id=i.menu_item_id
   where o.cafe_id=c and o.bill_id=bl.id and o.status<>'cancelled' and i.cancelled_at is null
 ), groups as (
   select 1 n,jsonb_agg(item order by created_at,id) items from listed where bl.split_checks is null having count(*)>0
   union all
   select g.n,jsonb_agg(i.item||jsonb_build_object('qty',(part.v->>'qty')::int) order by part.pos)
   from jsonb_array_elements(bl.split_checks) with ordinality g(parts,n)
   cross join lateral jsonb_array_elements(g.parts) with ordinality part(v,pos)
   join listed i on i.id::text=part.v->>'id' group by g.n
 )
 select jsonb_agg(items order by n) into pages from groups;
 if pages is null or jsonb_array_length(pages)<>coalesce(jsonb_array_length(bl.split_checks),1) then raise exception 'INVALID_PRINT_ITEMS';end if;
 payload:=jsonb_build_object('cafe',(select name from public.rp_cafes where id=c),'currency',bl.currency,
    'table',location,'pages',pages,'codes',links,'issued_at',bl.closed_at);
 insert into rp_private.lan_print_jobs(cafe_id,request_id,purpose,bill_id,payload,state,lease,lease_until,device_actor)
 values(c,r,'receipt',bl.id,payload,case when direct then 'leased' else 'pending' end,
   case when direct then gen_random_uuid() end,case when direct then clock_timestamp()+interval '2 minutes' end,
   case when direct then auth.uid() end) returning * into job;
 issued:=issued||jsonb_build_object('mode',case when direct then 'device' else 'bridge' end,'job_id',job.id,'state',job.state);
 update rp_private.receipts set result=issued where cafe_id=c and request_id=r;
 if direct then
   return issued||jsonb_build_object('lease',job.lease,'payload',payload,'printer',to_jsonb(route)-'cafe_id');
 end if;
 return issued;
end $$;

create function public.rp_device_print_ack(c uuid,i uuid,l uuid,s text) returns void
language plpgsql security definer set search_path='' as $$
begin
 perform rp_private.require_member(c);
 if s is null or s not in ('sent','failed','uncertain') then raise exception 'INVALID_PRINT_STATE';end if;
 update rp_private.lan_print_jobs set state=s,sent_at=case when s='sent' then clock_timestamp() end,
   last_error=case when s='failed' then 'Не удалось подключиться к принтеру.' when s='uncertain' then 'Проверьте бумагу перед повтором.' end
 where cafe_id=c and id=i and lease=l and device_actor=auth.uid() and state='leased' and lease_until>clock_timestamp();
 if not found then raise exception 'PRINT_LEASE_EXPIRED';end if;
end $$;

create function public.rp_print_status(c uuid,i uuid) returns text
language plpgsql security definer set search_path='' as $$
declare result text;
begin
 perform rp_private.require_member(c);
 select case when j.state='leased' and j.lease_until<now() then 'uncertain' else j.state end into result
 from rp_private.lan_print_jobs j join rp_private.receipts rec on rec.cafe_id=j.cafe_id and rec.request_id=j.request_id
 where j.cafe_id=c and j.id=i and j.purpose='receipt' and rec.actor_id=auth.uid() and rec.action='bill_issue';
 if result is null then raise exception 'JOB_NOT_FOUND';end if;
 return result;
end $$;
revoke all on function public.rp_core_poll(text),public.rp_issue_and_print(uuid,uuid,jsonb,boolean,jsonb),
 public.rp_device_print_ack(uuid,uuid,uuid,text),public.rp_print_status(uuid,uuid) from public,anon,authenticated;
grant execute on function public.rp_core_poll(text) to anon;
grant execute on function public.rp_issue_and_print(uuid,uuid,jsonb,boolean,jsonb),
 public.rp_device_print_ack(uuid,uuid,uuid,text),public.rp_print_status(uuid,uuid) to authenticated;
commit;
