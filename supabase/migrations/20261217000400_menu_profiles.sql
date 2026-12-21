begin;
create table if not exists rp_private.menu_profiles(
 cafe_id uuid primary key references public.rp_cafes(id) on delete cascade,
 info jsonb not null, rev int not null default 1);
alter table rp_private.menu_profiles enable row level security;

create or replace function public.rp_menu_profile(venue text) returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object('info',p.info,'rev',p.rev,'zone',c.timezone,'slug',c.slug)
 from public.rp_cafes c join rp_private.menu_profiles p on p.cafe_id=c.id
 where (c.slug=venue or c.id::text=venue) and (public.rp_menu_features(c.id::text)->>'enabled')::boolean
 order by (c.id::text=venue) desc limit 1
$$;
create or replace function public.rp_save_menu_profile(c uuid,info jsonb,revision int) returns jsonb
language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from public.rp_memberships m where m.cafe_id=c and m.user_id=auth.uid() and m.active and m.role='owner') then
  perform rp_private.require_admin();
 end if;
 perform 1 from public.rp_cafes where id=c for update;
 if not found or (public.rp_menu_features(c::text)->>'enabled')::boolean is not true then raise exception 'CAFE_DISABLED';end if;
 if coalesce((select rev from rp_private.menu_profiles where cafe_id=c),0) is distinct from revision then raise exception 'VERSION_CONFLICT';end if;
 if info is null or jsonb_typeof(info)<>'object' or length(info::text)>6000 or coalesce(length(trim(info->>'name')),0) not between 1 and 100
 or (info-array['name','about','address','phone','site','wifi','password','notice','start','end','icons'])<>'{}'::jsonb
 or exists(select 1 from jsonb_each(info) where key<>'icons' and jsonb_typeof(value)<>'string')
 or coalesce(info->>'start','')!~'^([01][0-9]|2[0-3]):[0-5][0-9]$'
 or coalesce(info->>'end','')!~'^([01][0-9]|2[0-3]):[0-5][0-9]$'
 or jsonb_typeof(info->'icons') is distinct from 'array' or jsonb_array_length(info->'icons')>3
 then raise exception 'INVALID_PROFILE';end if;
 insert into rp_private.menu_profiles values(c,info,revision+1)
 on conflict(cafe_id) do update set info=excluded.info,rev=excluded.rev;
 return public.rp_menu_profile(c::text);
end $$;
revoke all on function public.rp_save_menu_profile(uuid,jsonb,int),public.rp_menu_profile(text) from public,anon,authenticated;
grant execute on function public.rp_menu_profile(text) to anon,authenticated;
grant execute on function public.rp_save_menu_profile(uuid,jsonb,int) to authenticated;

-- Only published cafes may use the standard web menu.
do $patch$
declare f regprocedure; src text; alias_name text; guard text;
begin
 foreach f in array array['public.rp_web_menu(text)'::regprocedure,'public.rp_web_submit(text,uuid,text,text,jsonb)'::regprocedure] loop
 src:=pg_get_functiondef(f);
 alias_name:=case when strpos(src,'rp_web_submit')>0 then 'rp_cafes' else 'c' end;
 guard:=alias_name||'.slug in (''sun-sea'',''chez-oanh-test'')';
 if strpos(src,guard)=0 then raise exception 'MENU_CHANGED';end if;
 execute replace(src,guard,'('||guard||' or public.rp_menu_profile('||alias_name||'.id::text) is not null)');
 end loop;
end $patch$;
create table if not exists rp_private.menu_skins(cafe_id uuid primary key references public.rp_cafes(id) on delete cascade,skin jsonb not null,rev int not null);
alter table rp_private.menu_skins enable row level security;
create or replace function public.rp_menu_skin(venue text) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('skin',s.skin,'rev',s.rev) from public.rp_cafes c join rp_private.menu_skins s on s.cafe_id=c.id
 where (c.slug=venue or c.id::text=venue) and (public.rp_menu_features(c.id::text)->>'enabled')::boolean
 order by (c.id::text=venue) desc limit 1
$$;
create or replace function public.rp_save_menu_skin(c uuid,skin jsonb,revision int) returns int language plpgsql security definer set search_path='' as $$
begin
 perform rp_private.require_admin();
 perform 1 from public.rp_cafes where id=c for update;
 if not found or (public.rp_menu_features(c::text)->>'enabled')::boolean is not true then raise exception 'CAFE_DISABLED';end if;
 if coalesce((select rev from rp_private.menu_skins where cafe_id=c),0) is distinct from revision then raise exception 'VERSION_CONFLICT';end if;
 if jsonb_typeof(skin)<>'object' or length(skin::text)>2400000 then raise exception 'INVALID_SKIN';end if;
 insert into rp_private.menu_skins values(c,skin,revision+1) on conflict(cafe_id) do update set skin=excluded.skin,rev=excluded.rev;
 return revision+1;
end $$;
revoke all on function public.rp_save_menu_skin(uuid,jsonb,int),public.rp_menu_skin(text) from public,anon,authenticated;
grant execute on function public.rp_menu_skin(text) to anon,authenticated;
grant execute on function public.rp_save_menu_skin(uuid,jsonb,int) to authenticated;
notify pgrst,'reload schema';
commit;
