-- UniBuddy storage policies: private bucket, tenant-scoped via ub_resources.
-- Restores only resource metadata access needed for storage authorization.
-- Community/messaging/money features remain frozen. Backend website stays disabled.
begin;
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('ub-private','ub-private',false,52428800,array['application/pdf','image/jpeg','image/png','image/webp','text/plain','application/zip','application/x-zip-compressed','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.presentationml.presentation'])
on conflict (id) do update set public=false,file_size_limit=excluded.file_size_limit,allowed_mime_types=excluded.allowed_mime_types;

revoke all on public.ub_resources from public, anon;
grant select on public.ub_resources to authenticated;
grant insert (id,university_id,course_id,owner_id,upload_batch_id,assessment,resource_type,title,topic,rights_choice,rights_lane,status,storage_path,external_url) on public.ub_resources to authenticated;
grant update (status) on public.ub_resources to authenticated;

drop policy if exists ub_private_resource_read on storage.objects;
create policy ub_private_resource_read on storage.objects for select to authenticated using (
 bucket_id='ub-private' and exists (
  select 1 from public.ub_resources r
  where r.storage_path=storage.objects.name
    and public.ub_is_member(r.university_id)
    and (r.status='approved' or (r.owner_id=auth.uid() and r.status='pending'))
 )
);
drop policy if exists ub_private_resource_insert on storage.objects;
create policy ub_private_resource_insert on storage.objects for insert to authenticated with check (
 bucket_id='ub-private' and exists (
  select 1 from public.ub_resources r
  where r.storage_path=storage.objects.name
    and r.owner_id=auth.uid() and r.status='pending'
    and r.rights_choice in ('own','permission','open_license')
    and public.ub_is_member(r.university_id)
 )
);
drop policy if exists ub_private_resource_update_own on storage.objects;
create policy ub_private_resource_update_own on storage.objects for update to authenticated
using (bucket_id='ub-private' and exists (
 select 1 from public.ub_resources r where r.storage_path=storage.objects.name
 and r.owner_id=auth.uid() and r.status='pending' and public.ub_is_member(r.university_id)))
with check (bucket_id='ub-private' and exists (
 select 1 from public.ub_resources r where r.storage_path=storage.objects.name
 and r.owner_id=auth.uid() and r.status='pending' and public.ub_is_member(r.university_id)));
drop policy if exists ub_private_resource_delete_own on storage.objects;
create policy ub_private_resource_delete_own on storage.objects for delete to authenticated
using (bucket_id='ub-private' and exists (
 select 1 from public.ub_resources r where r.storage_path=storage.objects.name
 and r.owner_id=auth.uid() and r.status in ('pending','withdrawn') and public.ub_is_member(r.university_id)));
notify pgrst,'reload schema';
commit;
