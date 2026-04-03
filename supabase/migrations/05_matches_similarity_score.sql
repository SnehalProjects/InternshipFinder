-- Dashboard + /api/resume/process expect `matches.similarity_score`.

alter table public.matches
  add column if not exists similarity_score double precision default 0;

update public.matches
set similarity_score = coalesce(similarity_score, 0);

alter table public.matches
  alter column similarity_score set not null;

alter table public.matches
  alter column similarity_score set default 0;
