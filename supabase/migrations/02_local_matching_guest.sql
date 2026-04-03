-- Guest matches + resume skills for local (non-embedding) matching
alter table matches add column if not exists session_id uuid;

alter table resumes add column if not exists skills text[] default '{}';
alter table resumes add column if not exists experience_level text;

-- Embeddings optional when using skill overlap only
alter table profiles alter column resume_embedding drop not null;
alter table resumes alter column resume_embedding drop not null;
