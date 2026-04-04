-- `match_id` = same UUID as `matches.internship_id`. Drop FK to `internships` so inserts work
-- when internships is empty or out of sync.

alter table public.roadmaps
  drop constraint if exists roadmaps_match_id_fkey;

-- Any other FK on roadmaps pointing at internships (nonstandard names)
do $$
declare
  r record;
begin
  for r in
    select c.conname
    from pg_constraint c
    join pg_class t on c.conrelid = t.oid
    join pg_namespace n on t.relnamespace = n.oid
    where n.nspname = 'public'
      and t.relname = 'roadmaps'
      and c.contype = 'f'
      and pg_get_constraintdef(c.oid) ~* 'internships'
  loop
    execute format('alter table public.roadmaps drop constraint %I', r.conname);
  end loop;
end $$;
