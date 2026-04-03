-- Enable pgvector
create extension if not exists vector;

-- Add embedding + resume fields to profiles
alter table profiles
  add column if not exists skills text[] default '{}',
  add column if not exists experience_level text,
  add column if not exists resume_text text,
  add column if not exists resume_embedding vector(1536);

-- Add embedding to internships
alter table internships
  add column if not exists embedding vector(1536);

-- Matches table
create table if not exists matches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  internship_id uuid references internships(id) on delete cascade,
  similarity_score float not null,
  skill_gaps text[] default '{}',
  created_at timestamptz default now()
);

-- Cosine similarity search function
create or replace function match_internships(
  query_embedding vector(1536),
  match_threshold float default 0.4,
  match_count int default 10
)
returns table (
  id uuid, title text, company text,
  required_skills text[], similarity float
)
language sql stable as $$
  select
    id, title, company, required_skills,
    1 - (embedding <=> query_embedding) as similarity
  from internships
  where 1 - (embedding <=> query_embedding) > match_threshold
  order by embedding <=> query_embedding
  limit match_count;
$$;