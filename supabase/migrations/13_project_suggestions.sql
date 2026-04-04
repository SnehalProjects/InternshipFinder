-- New table to store AI-generated project suggestions tied to a user's skill gap analysis
-- This migration is additive and does not modify existing tables.
-- Note: If a dedicated skill_gap_analysis table exists in your environment, you can add an FK.
-- In this codebase we only reference a provided gap_analysis_id (uuid) without enforcing FK to avoid coupling.

create table if not exists public.project_suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  gap_analysis_id uuid not null,
  project_title text not null,
  project_description text not null,
  skills_covered text[] not null default '{}'::text[],
  difficulty text not null check (difficulty in ('beginner','intermediate','advanced')),
  estimated_hours integer not null check (estimated_hours > 0 and estimated_hours <= 400),
  tech_stack text[] not null default '{}'::text[],
  github_template_url text null,
  created_at timestamptz not null default now()
);

create index if not exists project_suggestions_user_gap_idx
  on public.project_suggestions (user_id, gap_analysis_id);

-- Enable RLS: users can only read/write their own rows
alter table public.project_suggestions enable row level security;

drop policy if exists "project_suggestions_select_own" on public.project_suggestions;
create policy "project_suggestions_select_own"
  on public.project_suggestions
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "project_suggestions_insert_own" on public.project_suggestions;
create policy "project_suggestions_insert_own"
  on public.project_suggestions
  for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "project_suggestions_update_own" on public.project_suggestions;
create policy "project_suggestions_update_own"
  on public.project_suggestions
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "project_suggestions_delete_own" on public.project_suggestions;
create policy "project_suggestions_delete_own"
  on public.project_suggestions
  for delete
  to authenticated
  using (user_id = auth.uid());

