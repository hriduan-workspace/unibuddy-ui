-- Fresh, EMPTY disposable projects only. NOT an upgrade for populated projects.
-- Apply 001, 002, then this file as one gated setup before any Auth users exist.
-- Independent PostgreSQL/Supabase security review and live tests required.
begin;
do $$ begin
  if exists(select 1 from auth.users) or exists(select 1 from public.ub_profiles)
     or exists(select 1 from public.ub_reports) then
    raise exception 'Unsafe non-empty project: stop; design and review a separate data migration';
  end if;
  -- No unidentified storage policy is safe to assume non-permissive. Never drop others.
  if exists(select 1 from pg_catalog.pg_policies where schemaname='storage' and tablename='objects') then
    raise exception 'Unexpected Storage policy: stop and independently inventory all policies';
  end if;
  if exists(select 1 from storage.buckets where id='ub-private' and public) then
    raise exception 'Private bucket unexpectedly public';
  end if;
end $$;

-- Signup alone has no university; do not create a global private profile.
drop trigger if exists ub_on_auth_user_created on auth.users;
drop function if exists public.ub_handle_new_user();
drop table public.ub_profiles;
create table public.ub_profiles (
  university_id uuid not null,
  user_id uuid not null,
  full_name text not null default '' check (char_length(full_name) <= 120),
  avatar_path text,
  bio text not null default '' check (char_length(bio) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (university_id,user_id),
  foreign key (university_id,user_id) references public.ub_memberships(university_id,user_id) on delete cascade
);
alter table public.ub_profiles enable row level security;
revoke all on public.ub_profiles from public, anon, authenticated;
grant select (university_id,user_id,full_name,avatar_path,bio,created_at,updated_at) on public.ub_profiles to authenticated;
grant insert (university_id,user_id,full_name,bio) on public.ub_profiles to authenticated;
grant update (full_name,bio) on public.ub_profiles to authenticated;
-- Avatars remain unavailable until private Storage and signed-link access are reviewed.
create policy ub_profiles_read_self on public.ub_profiles for select to authenticated
  using (user_id=auth.uid() and public.ub_is_member(university_id));
create policy ub_profiles_insert_self on public.ub_profiles for insert to authenticated
  with check (user_id=auth.uid() and public.ub_is_member(university_id));
create policy ub_profiles_update_self on public.ub_profiles for update to authenticated
  using (user_id=auth.uid() and public.ub_is_member(university_id))
  with check (user_id=auth.uid() and public.ub_is_member(university_id));

create or replace function public.ub_member_directory(p_university_id uuid)
returns table (user_id uuid, full_name text, avatar_path text, bio text, role text)
language plpgsql stable security definer set search_path = pg_catalog, public, auth as $$
begin
  if auth.uid() is null or not public.ub_is_member(p_university_id) then raise exception 'University membership required'; end if;
  return query select p.user_id,p.full_name,p.avatar_path,p.bio,m.role
    from public.ub_memberships m join public.ub_profiles p
      on p.user_id=m.user_id and p.university_id=m.university_id
    where m.university_id=p_university_id and m.status='active' and m.directory_opt_in
    order by p.full_name;
end $$;
-- No opt-in workflow exists; do not expose directory until reviewed.
revoke all on function public.ub_member_directory(uuid) from public, anon, authenticated;

-- Declarative per-kind composite references prevent unknown or wrong-tenant
-- targets even for trusted writers. RESTRICT preserves referential integrity;
-- deletion/retention policy must be resolved before reports can be enabled.
alter table public.ub_comments add constraint ub_comments_tenant_id_unique unique (university_id,id);
alter table public.ub_messages add constraint ub_messages_tenant_id_unique unique (university_id,id);
alter table public.ub_reports
  add column profile_target uuid generated always as (case when target_type='profile' then target_id end) stored,
  add column post_target uuid generated always as (case when target_type='post' then target_id end) stored,
  add column comment_target uuid generated always as (case when target_type='comment' then target_id end) stored,
  add column resource_target uuid generated always as (case when target_type='resource' then target_id end) stored,
  add column message_target uuid generated always as (case when target_type='message' then target_id end) stored,
  add column event_target uuid generated always as (case when target_type='event' then target_id end) stored,
  add constraint ub_report_profile_fk foreign key (university_id,profile_target) references public.ub_profiles(university_id,user_id),
  add constraint ub_report_post_fk foreign key (university_id,post_target) references public.ub_posts(university_id,id),
  add constraint ub_report_comment_fk foreign key (university_id,comment_target) references public.ub_comments(university_id,id),
  add constraint ub_report_resource_fk foreign key (university_id,resource_target) references public.ub_resources(university_id,id),
  add constraint ub_report_message_fk foreign key (university_id,message_target) references public.ub_messages(university_id,id),
  add constraint ub_report_event_fk foreign key (university_id,event_target) references public.ub_events(university_id,id);
revoke all on public.ub_reports from public, anon, authenticated;

-- Strict no-tenant-mutation rule after revocation; feature grants remain revoked.
drop policy if exists ub_posts_delete_self on public.ub_posts;
create policy ub_posts_delete_self on public.ub_posts for delete to authenticated using (author_id=auth.uid() and public.ub_is_member(university_id));
drop policy if exists ub_reactions_delete_self on public.ub_reactions;
create policy ub_reactions_delete_self on public.ub_reactions for delete to authenticated using (user_id=auth.uid() and public.ub_is_member(university_id));
drop policy if exists ub_event_rsvps_delete_self on public.ub_event_rsvps;
create policy ub_event_rsvps_delete_self on public.ub_event_rsvps for delete to authenticated using (user_id=auth.uid() and public.ub_is_member(university_id));
notify pgrst, 'reload schema';
commit;
