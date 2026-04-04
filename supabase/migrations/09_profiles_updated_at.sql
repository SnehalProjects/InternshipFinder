-- Resume process upserts `profiles.updated_at`; add if the table predates this column.

alter table public.profiles
  add column if not exists updated_at timestamptz default now();

update public.profiles
set updated_at = coalesce(updated_at, now());
