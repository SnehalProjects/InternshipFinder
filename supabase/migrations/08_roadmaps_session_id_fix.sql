-- Run this if migration 07 stopped at the session index (roadmaps table existed without session_id).

alter table public.roadmaps
  add column if not exists session_id uuid;

drop index if exists public.roadmaps_session_match_idx;

create unique index roadmaps_session_match_idx
  on public.roadmaps (session_id, match_id)
  where session_id is not null and user_id is null;
