-- App inserts/selects `matches.skill_gaps` (missing required skills vs resume).

alter table public.matches
  add column if not exists skill_gaps text[] default '{}'::text[];

update public.matches
set skill_gaps = coalesce(skill_gaps, '{}'::text[]);

alter table public.matches
  alter column skill_gaps set default '{}'::text[];

alter table public.matches
  alter column skill_gaps set not null;
