// Source assertions only; not a substitute for executing migrations or RLS.
const fs=require('node:fs'),assert=require('node:assert/strict');
const s=fs.readFileSync('backend/supabase/migrations/202612260003_migration_findings.sql','utf8');
for(const v of ['exists(select 1 from auth.users)',"schemaname='storage' and tablename='objects'",'primary key (university_id,user_id)','references public.ub_memberships(university_id,user_id)','user_id=auth.uid() and public.ub_is_member(university_id)','p.user_id=m.user_id and p.university_id=m.university_id','revoke all on function public.ub_member_directory(uuid) from public, anon, authenticated','revoke all on public.ub_reports from public, anon, authenticated']) assert(s.includes(v),v);
for(const type of ['profile','post','comment','resource','message','event']) assert(s.includes(`constraint ub_report_${type}_fk`),type);
const js=fs.readFileSync('public/assets/backend-client.js','utf8');assert(js.includes("select: 'user_id,full_name,avatar_path,bio', university_id: `eq.${universityId}`"));
const config=fs.readFileSync('public/assets/config.js','utf8');assert(config.includes('enableExperimentalBackend: false'));
console.log('Migration finding source checks: PASS (not SQL execution or live authorization)');
