-- Mock interview: persisted sessions and per-question responses (match context = internship id).

create table if not exists public.interview_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  session_id uuid,
  internship_id uuid not null,
  job_title text not null,
  company_name text not null,
  skills_list text[] not null default '{}'::text[],
  questions jsonb not null default '[]'::jsonb,
  average_score numeric(4, 2),
  status text not null default 'completed' check (status in ('in_progress', 'completed')),
  created_at timestamptz not null default now(),
  completed_at timestamptz not null default now(),
  constraint interview_sessions_owner check (
    (user_id is not null and session_id is null)
    or (user_id is null and session_id is not null)
  )
);

create index if not exists interview_sessions_user_idx
  on public.interview_sessions (user_id)
  where user_id is not null;

create index if not exists interview_sessions_guest_idx
  on public.interview_sessions (session_id)
  where session_id is not null;

create index if not exists interview_sessions_internship_idx
  on public.interview_sessions (internship_id);

create table if not exists public.interview_responses (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.interview_sessions(id) on delete cascade,
  question_index int not null check (question_index >= 0 and question_index < 32),
  question_type text not null default '',
  question_text text not null,
  student_answer text not null,
  evaluation jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists interview_responses_session_idx
  on public.interview_responses (session_id);

alter table public.interview_sessions enable row level security;
alter table public.interview_responses enable row level security;

-- Authenticated users: own session rows
drop policy if exists "interview_sessions_select_own" on public.interview_sessions;
create policy "interview_sessions_select_own"
  on public.interview_sessions
  for select
  to authenticated
  using (user_id = auth.uid());

drop policy if exists "interview_sessions_insert_own" on public.interview_sessions;
create policy "interview_sessions_insert_own"
  on public.interview_sessions
  for insert
  to authenticated
  with check (user_id = auth.uid());

drop policy if exists "interview_sessions_update_own" on public.interview_sessions;
create policy "interview_sessions_update_own"
  on public.interview_sessions
  for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "interview_sessions_delete_own" on public.interview_sessions;
create policy "interview_sessions_delete_own"
  on public.interview_sessions
  for delete
  to authenticated
  using (user_id = auth.uid());

-- Responses: visible if parent session is owned
drop policy if exists "interview_responses_select_own" on public.interview_responses;
create policy "interview_responses_select_own"
  on public.interview_responses
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.interview_sessions s
      where s.id = interview_responses.session_id
        and s.user_id = auth.uid()
    )
  );

drop policy if exists "interview_responses_insert_own" on public.interview_responses;
create policy "interview_responses_insert_own"
  on public.interview_responses
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.interview_sessions s
      where s.id = interview_responses.session_id
        and s.user_id = auth.uid()
    )
  );

drop policy if exists "interview_responses_update_own" on public.interview_responses;
create policy "interview_responses_update_own"
  on public.interview_responses
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.interview_sessions s
      where s.id = interview_responses.session_id
        and s.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.interview_sessions s
      where s.id = interview_responses.session_id
        and s.user_id = auth.uid()
    )
  );

drop policy if exists "interview_responses_delete_own" on public.interview_responses;
create policy "interview_responses_delete_own"
  on public.interview_responses
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.interview_sessions s
      where s.id = interview_responses.session_id
        and s.user_id = auth.uid()
    )
  );
