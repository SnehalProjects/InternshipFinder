-- MiniLM-L6-v2 embeddings are 384-dimensional (replaces OpenAI 1536-d vectors)
-- Safe if `resumes` (or others) never had embedding columns (partial / older schemas).

-- 1) Create missing embedding columns (must run before UPDATE / ALTER on those columns)
do $ensure$
begin
  if not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'resumes'
      and column_name = 'resume_embedding'
  ) then
    alter table public.resumes add column resume_embedding vector(384);
  end if;

  if not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'profiles'
      and column_name = 'resume_embedding'
  ) then
    alter table public.profiles add column resume_embedding vector(384);
  end if;

  if not exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'internships'
      and column_name = 'embedding'
  ) then
    alter table public.internships add column embedding vector(384);
  end if;
end
$ensure$;

-- 2) Drop old vectors (dimension / model change); safe on NULL-only columns
update public.internships set embedding = null where embedding is not null;
update public.profiles set resume_embedding = null where resume_embedding is not null;
update public.resumes set resume_embedding = null where resume_embedding is not null;

-- 3) Cast columns to 384-d (works when upgrading from vector(1536) or already vector(384))
alter table public.profiles alter column resume_embedding type vector(384);
alter table public.internships alter column embedding type vector(384);
alter table public.resumes alter column resume_embedding type vector(384);

-- Changing embedding dimension changes the function result row vs stored vectors; must DROP first (see 42P13).
drop function if exists public.match_internships(vector, double precision, integer);

-- required_skills is jsonb in many Supabase schemas (JSON from API); declare jsonb to match.
-- to_jsonb() keeps jsonb as-is and converts text[] to a JSON array if your column is still text[].
create or replace function public.match_internships(
  query_embedding vector(384),
  match_threshold float default 0.3,
  match_count int default 10
)
returns table (
  id uuid,
  title text,
  company text,
  required_skills jsonb,
  similarity double precision
)
language sql
stable
as $$
  select
    i.id,
    i.title,
    i.company,
    to_jsonb(i.required_skills) as required_skills,
    (1 - (i.embedding <=> query_embedding))::double precision as similarity
  from public.internships i
  where i.embedding is not null
    and 1 - (i.embedding <=> query_embedding) > match_threshold
  order by i.embedding <=> query_embedding
  limit match_count;
$$;

alter table public.profiles add column if not exists predicted_role text;
alter table public.profiles add column if not exists resume_summary text;
alter table public.profiles add column if not exists role_confidence integer default 0;
alter table public.profiles add column if not exists alternate_roles text[] default '{}';
alter table public.profiles add column if not exists analysis_payload jsonb;

alter table public.resumes add column if not exists predicted_role text;
alter table public.resumes add column if not exists resume_summary text;
alter table public.resumes add column if not exists role_confidence integer default 0;
alter table public.resumes add column if not exists alternate_roles text[] default '{}';
alter table public.resumes add column if not exists analysis_payload jsonb;
