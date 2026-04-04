-- API selects/inserts roadmaps.hours_per_week; older `roadmaps` tables may omit it.

alter table public.roadmaps
  add column if not exists hours_per_week integer default 10;

update public.roadmaps
set hours_per_week = coalesce(hours_per_week, 10);

alter table public.roadmaps
  alter column hours_per_week set not null;
