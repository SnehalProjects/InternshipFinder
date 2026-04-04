-- Logged-in users: user_id set, session_id NULL. Guests: session_id set, user_id NULL.
-- Drop NOT NULL if the column was tightened in the dashboard (common cause of this error).

alter table public.matches
  alter column session_id drop not null;

alter table public.matches
  alter column user_id drop not null;
