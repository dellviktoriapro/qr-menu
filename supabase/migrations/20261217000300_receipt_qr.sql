begin;
alter table rp_private.cafe_features add column if not exists receipt_qr boolean not null default true;
-- Preserve the existing admin checks, revision handling and subscription rules.
do $patch$
declare
 a text := pg_get_functiondef('public.rp_admin_features(uuid,jsonb)'::regprocedure);
 m text := pg_get_functiondef('public.rp_menu_features(text)'::regprocedure);
begin
 if position('receipt_qr' in a)=0 then
  a:=replace(a,'split=(settings->>''split'')::boolean', 'receipt_qr=coalesce((settings->>''receipt_qr'')::boolean,receipt_qr),split=(settings->>''split'')::boolean');
  if position('receipt_qr' in a)=0 then raise exception 'Unexpected admin function'; end if;
  execute a;
 end if;
 if position('receipt_qr' in m)=0 then
  m:=replace(m,'''split'',coalesce(f.split,true)', '''receipt_qr'',coalesce(f.receipt_qr,true),''split'',coalesce(f.split,true)');
  if position('receipt_qr' in m)=0 then raise exception 'Unexpected menu function'; end if;
  execute m;
 end if;
end $patch$;
commit;
select public.rp_menu_features('sun-sea')->'receipt_qr' as receipt_qr;
