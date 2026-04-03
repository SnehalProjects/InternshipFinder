-- Guest `resumes` rows expected by app/api/resume/process (may be missing on older / hand-created tables)

alter table public.resumes add column if not exists resume_text text;
alter table public.resumes add column if not exists session_id uuid;
alter table public.resumes add column if not exists is_guest boolean default true;
alter table public.resumes add column if not exists user_id uuid;

-- Already may exist from 02/03; safe to repeat
alter table public.resumes add column if not exists skills text[] default '{}';
alter table public.resumes add column if not exists experience_level text;
alter table public.resumes add column if not exists resume_embedding vector(384);

alter table public.resumes add column if not exists predicted_role text;
alter table public.resumes add column if not exists resume_summary text;
alter table public.resumes add column if not exists role_confidence integer default 0;
alter table public.resumes add column if not exists alternate_roles text[] default '{}';
alter table public.resumes add column if not exists analysis_payload jsonb;

alter table public.resumes add column if not exists created_at timestamptz default now();
