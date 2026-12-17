begin;
-- Use the same validated web cart for both published menus.
do $migration$
declare ddl text;
begin
 ddl:=pg_get_functiondef('public.rp_web_menu(text)'::regprocedure);
 if strpos(ddl,'c.slug=''sun-sea''')=0 then raise exception 'MENU_CHANGED';end if;
 execute replace(ddl,'c.slug=''sun-sea''','c.slug in (''sun-sea'',''chez-oanh-test'')');
 ddl:=pg_get_functiondef('public.rp_web_submit(text,uuid,text,text,jsonb)'::regprocedure);
 if strpos(ddl,'rp_cafes.slug=''sun-sea''')=0 then raise exception 'SUBMIT_CHANGED';end if;
 execute replace(ddl,'rp_cafes.slug=''sun-sea''','rp_cafes.slug in (''sun-sea'',''chez-oanh-test'')');
end $migration$;
commit;
