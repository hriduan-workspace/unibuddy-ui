-- Read-only inventory; ONLY reviewed disposable project, synthetic data only.
-- Output is restricted evidence, not proof of effective permissions.
\set ON_ERROR_STOP on
begin read only;
select version();
select n.nspname as schema, c.relname, c.relkind, c.relrowsecurity, c.relforcerowsecurity
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname in ('public','storage') and c.relkind in ('r','p','v','m')
  and (c.relname like 'ub\_%' escape '\' or (n.nspname='storage' and c.relname in ('buckets','objects')))
order by 1,2;
select schemaname,tablename,policyname,permissive,roles,cmd,qual,with_check from pg_policies
where (schemaname='public' and tablename like 'ub\_%' escape '\') or (schemaname='storage' and tablename='objects')
order by 1,2,3;
select grantee,table_schema,table_name,privilege_type from information_schema.role_table_grants
where (table_schema='public' and table_name like 'ub\_%' escape '\') or (table_schema='storage' and table_name in ('objects','buckets'))
order by 1,2,3,4;
select id, public from storage.buckets order by id;
select n.nspname,p.proname,pg_get_function_identity_arguments(p.oid) as args,
 p.prosecdef,pg_get_userbyid(p.proowner) as owner,p.proconfig,p.proacl
from pg_proc p join pg_namespace n on n.oid=p.pronamespace
where n.nspname='public' and p.proname like 'ub\_%' escape '\' order by 1,2,3;
rollback;
