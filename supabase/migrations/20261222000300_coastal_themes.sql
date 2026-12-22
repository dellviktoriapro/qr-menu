begin;
set local lock_timeout='4s';
-- Add coastal theme IDs without invalidating existing preferences.
alter table public.rp_cafes drop constraint rp_cafes_design_check;
alter table public.rp_cafes add constraint rp_cafes_design_check check (
 design in ('pine','atelier','wine','sage','coast','glass-pine','glass-olive','glass-aqua','glass-wine','glass-rose','glass-sea-light','glass-sea-dark','glass-coast-light','glass-coast-dark')
);
do $migration$
declare
  source text := pg_get_functiondef('rp_private.set_cafe_design(uuid,uuid,jsonb)'::regprocedure);
  old_values text := $v$('pine','atelier','wine','sage','coast','glass-pine','glass-olive','glass-aqua','glass-wine','glass-rose')$v$;
  new_values text := $v$('pine','atelier','wine','sage','coast','glass-pine','glass-olive','glass-aqua','glass-wine','glass-rose','glass-sea-light','glass-sea-dark','glass-coast-light','glass-coast-dark')$v$;
begin
  if strpos(source,old_values)=0 then raise exception 'THEME_CONTRACT_CHANGED'; end if;
  execute replace(source,old_values,new_values);
end $migration$;
commit;
