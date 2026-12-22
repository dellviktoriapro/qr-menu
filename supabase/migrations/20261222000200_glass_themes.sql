begin;
set local lock_timeout='4s';
-- Keep every existing theme valid. New theme IDs can be persisted by owners.
alter table public.rp_cafes drop constraint rp_cafes_design_check;
alter table public.rp_cafes add constraint rp_cafes_design_check check (
 design in ('pine','atelier','wine','sage','coast','glass-pine','glass-olive','glass-aqua','glass-wine','glass-rose')
);
do $migration$
declare
  source text := pg_get_functiondef('rp_private.set_cafe_design(uuid,uuid,jsonb)'::regprocedure);
  old_values text := $v$('pine','atelier','wine','sage','coast')$v$;
  new_values text := $v$('pine','atelier','wine','sage','coast','glass-pine','glass-olive','glass-aqua','glass-wine','glass-rose')$v$;
begin
  if strpos(source,old_values)=0 then raise exception 'THEME_CONTRACT_CHANGED'; end if;
  execute replace(source,old_values,new_values);
end $migration$;
commit;
