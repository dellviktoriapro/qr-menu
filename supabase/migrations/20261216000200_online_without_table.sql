begin;
-- A remote order has its own bill. Keep the unique open-bill index for physical tables.
alter table public.rp_bills alter column table_id drop not null;

do $migration$
declare
  ddl text := pg_get_functiondef('rp_private.command(uuid,uuid,text,jsonb)'::regprocedure);
  first_line text := 'select id into tid from public.rp_tables where cafe_id=c and label=b->>''table'' and active;';
  last_line text := 'ck:=coalesce(nullif(b->>''check'',''''),''Общий счёт'');';
begin
  if strpos(ddl,first_line)=0 or strpos(ddl,last_line)=0 then raise exception 'COMMAND_CHANGED';end if;
  ddl:=replace(ddl,first_line,$new$if b->>'online_bill' is not null then
    select * into bill from public.rp_bills where cafe_id=c and id=(b->>'online_bill')::uuid and table_id is null and status='open' for update;
    if not found then raise exception 'BILL_NOT_OPEN';end if;
    if m.role='waiter' and exists(select from public.rp_orders where cafe_id=c and bill_id=bill.id and waiter_id is distinct from auth.uid()) then raise exception 'BILL_NOT_ASSIGNED';end if;
    bid:=bill.id;
  else
  $new$||first_line);
  execute replace(ddl,last_line,'end if; '||last_line);

  ddl:=pg_get_functiondef('public.rp_prepare_incoming(uuid,uuid,jsonb)'::regprocedure);
  first_line:='n:=b->>''table'';if not exists(select 1 from public.rp_tables where cafe_id=c and label=n and active)';
  last_line:='jsonb_build_object(''table'',n,''check'',ck->>''label''';
  if strpos(ddl,first_line)=0 or strpos(ddl,last_line)=0 then raise exception 'INCOMING_CHANGED';end if;
  ddl:=replace(ddl,'declare m public.rp_memberships;', 'declare online_id uuid; m public.rp_memberships;');
  ddl:=replace(ddl,first_line,$new$n:=nullif(trim(b->>'table'),'');
  if w.channel='online' and n is null then
    insert into public.rp_bills(cafe_id,currency) select c,currency from public.rp_cafes where id=c returning id into online_id;
  elsif not exists(select 1 from public.rp_tables where cafe_id=c and label=n and active)$new$);
  execute replace(ddl,last_line,'jsonb_build_object(''online_bill'',online_id,''table'',n,''check'',ck->>''label''');
end $migration$;
commit;
