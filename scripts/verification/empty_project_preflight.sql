-- Gate before ANY migration. Independent review and verified project identity required.
-- Does not prove that the remote project is the intended project, or enumerate all privileges.
\set ON_ERROR_STOP on
begin read only;
do $$ begin
  if exists (select 1 from auth.users) then raise exception 'STOP: Auth users present'; end if;
  if exists (select 1 from storage.buckets) then raise exception 'STOP: Storage buckets present'; end if;
  if exists (select 1 from storage.objects) then raise exception 'STOP: Storage objects present'; end if;
  if exists (select 1 from pg_policies where schemaname='storage' and tablename='objects') then raise exception 'STOP: Storage object policies present'; end if;
  if exists (select 1 from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname like 'ub\_%' escape '\' and c.relkind in ('r','p','v','m')) then raise exception 'STOP: UniBuddy objects already present'; end if;
  raise notice 'Empty-project checks passed; project identity and human review still required';
end $$;
rollback;
