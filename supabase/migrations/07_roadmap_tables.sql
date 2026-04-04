-- Curated learning resources + persisted user roadmaps (no change to existing matches/resumes logic).

create table if not exists public.skill_resources (
  id uuid primary key default gen_random_uuid(),
  skill text not null,
  estimated_hours int not null default 8 check (estimated_hours > 0 and estimated_hours <= 120),
  resources jsonb not null default '[]'::jsonb,
  project text not null default ''
);

create unique index if not exists skill_resources_skill_lower_idx on public.skill_resources (lower(skill));

create table if not exists public.roadmaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  session_id uuid,
  match_id uuid not null,
  hours_per_week int not null default 10 check (hours_per_week >= 1 and hours_per_week <= 80),
  weeks jsonb not null default '[]'::jsonb,
  generated_at timestamptz not null default now(),
  constraint roadmaps_owner check (
    (user_id is not null and session_id is null)
    or (user_id is null and session_id is not null)
  )
);

-- If `roadmaps` already existed without guest support, CREATE TABLE was skipped — add column before indexes.
alter table public.roadmaps
  add column if not exists session_id uuid;

alter table public.roadmaps
  add column if not exists hours_per_week integer default 10;

update public.roadmaps
set hours_per_week = coalesce(hours_per_week, 10);

alter table public.roadmaps
  alter column hours_per_week set not null;

drop index if exists public.roadmaps_user_match_idx;
drop index if exists public.roadmaps_session_match_idx;

create unique index roadmaps_user_match_idx
  on public.roadmaps (user_id, match_id)
  where user_id is not null;

create unique index roadmaps_session_match_idx
  on public.roadmaps (session_id, match_id)
  where session_id is not null and user_id is null;

-- Seed rows (lowercase skill keys for lookups)
insert into public.skill_resources (skill, estimated_hours, resources, project) values
(
  'html',
  5,
  '[{"type":"docs","title":"MDN HTML","url":"https://developer.mozilla.org/en-US/docs/Learn/HTML"},{"type":"youtube","title":"HTML crash course (search)","url":"https://www.youtube.com/results?search_query=html+full+course"}]'::jsonb,
  'Build a semantic profile page with sections and a contact form'
),
(
  'css',
  6,
  '[{"type":"docs","title":"MDN CSS","url":"https://developer.mozilla.org/en-US/docs/Learn/CSS"},{"type":"youtube","title":"CSS layout tutorials","url":"https://www.youtube.com/results?search_query=css+flexbox+grid"}]'::jsonb,
  'Style your profile page with flexbox, responsive breakpoints, and a dark mode toggle'
),
(
  'javascript',
  10,
  '[{"type":"docs","title":"MDN JavaScript","url":"https://developer.mozilla.org/en-US/docs/Learn/JavaScript"},{"type":"youtube","title":"JavaScript fundamentals","url":"https://www.youtube.com/results?search_query=javascript+full+course"}]'::jsonb,
  'Add interactivity: validate the form, toggle UI state, fetch public JSON'
),
(
  'typescript',
  10,
  '[{"type":"docs","title":"TypeScript Handbook","url":"https://www.typescriptlang.org/docs/handbook/intro.html"},{"type":"youtube","title":"TypeScript for beginners","url":"https://www.youtube.com/results?search_query=typescript+tutorial"}]'::jsonb,
  'Convert one JS module to TS with interfaces for your API responses'
),
(
  'react',
  12,
  '[{"type":"docs","title":"React Learn","url":"https://react.dev/learn"},{"type":"youtube","title":"React 19 / hooks","url":"https://www.youtube.com/results?search_query=react+hooks+tutorial"}]'::jsonb,
  'Build a small dashboard with components, state, and a filtered list'
),
(
  'next.js',
  12,
  '[{"type":"docs","title":"Next.js Docs","url":"https://nextjs.org/docs"},{"type":"youtube","title":"Next.js app router","url":"https://www.youtube.com/results?search_query=nextjs+app+router"}]'::jsonb,
  'Create an app route that reads search params and renders server + client pieces'
),
(
  'node.js',
  10,
  '[{"type":"docs","title":"Node.js docs","url":"https://nodejs.org/en/docs"},{"type":"youtube","title":"Node.js REST API","url":"https://www.youtube.com/results?search_query=nodejs+express+tutorial"}]'::jsonb,
  'Expose two JSON endpoints and log requests with middleware'
),
(
  'sql',
  8,
  '[{"type":"docs","title":"SQLBolt","url":"https://sqlbolt.com/"},{"type":"youtube","title":"SQL practice","url":"https://www.youtube.com/results?search_query=sql+basics+tutorial"}]'::jsonb,
  'Model two related tables and write joins + aggregations for a report'
),
(
  'postgresql',
  8,
  '[{"type":"docs","title":"PostgreSQL tutorial","url":"https://www.postgresql.org/docs/current/tutorial.html"},{"type":"youtube","title":"PostgreSQL intro","url":"https://www.youtube.com/results?search_query=postgresql+tutorial"}]'::jsonb,
  'Create schema, indexes, and a simple query plan for a slow query'
),
(
  'git',
  5,
  '[{"type":"docs","title":"Pro Git book","url":"https://git-scm.com/book/en/v2"},{"type":"youtube","title":"Git basics","url":"https://www.youtube.com/results?search_query=git+tutorial"}]'::jsonb,
  'Branch, merge, resolve a conflict, and open a PR-style summary in markdown'
),
(
  'docker',
  8,
  '[{"type":"docs","title":"Docker overview","url":"https://docs.docker.com/get-started/overview/"},{"type":"youtube","title":"Docker for devs","url":"https://www.youtube.com/results?search_query=docker+tutorial"}]'::jsonb,
  'Dockerfile + compose for a tiny API + db service on localhost'
),
(
  'figma',
  6,
  '[{"type":"docs","title":"Figma Learn","url":"https://help.figma.com/hc/en-us"},{"type":"youtube","title":"Figma UI kit","url":"https://www.youtube.com/results?search_query=figma+tutorial"}]'::jsonb,
  'Recreate one screen from a reference with components and auto-layout'
),
(
  'python',
  10,
  '[{"type":"docs","title":"Python tutorial","url":"https://docs.python.org/3/tutorial/"},{"type":"youtube","title":"Python basics","url":"https://www.youtube.com/results?search_query=python+tutorial"}]'::jsonb,
  'CLI script that reads CSV, aggregates stats, prints a summary'
),
(
  'java',
  10,
  '[{"type":"docs","title":"Oracle Java tutorials","url":"https://docs.oracle.com/javase/tutorial/"},{"type":"youtube","title":"Java OOP","url":"https://www.youtube.com/results?search_query=java+oop+tutorial"}]'::jsonb,
  'Implement a small domain model with interfaces and unit tests'
),
(
  'tailwind css',
  6,
  '[{"type":"docs","title":"Tailwind docs","url":"https://tailwindcss.com/docs"},{"type":"youtube","title":"Tailwind UI patterns","url":"https://www.youtube.com/results?search_query=tailwind+css+tutorial"}]'::jsonb,
  'Rebuild one card layout using only utility classes'
),
(
  'graphql',
  8,
  '[{"type":"docs","title":"GraphQL learn","url":"https://graphql.org/learn/"},{"type":"youtube","title":"GraphQL APIs","url":"https://www.youtube.com/results?search_query=graphql+tutorial"}]'::jsonb,
  'Define a schema with queries and resolvers for two related types'
),
(
  'mongodb',
  8,
  '[{"type":"docs","title":"MongoDB University intro","url":"https://www.mongodb.com/docs/manual/introduction/"},{"type":"youtube","title":"MongoDB basics","url":"https://www.youtube.com/results?search_query=mongodb+tutorial"}]'::jsonb,
  'CRUD app against a local collection with basic indexing'
),
(
  'redis',
  6,
  '[{"type":"docs","title":"Redis docs","url":"https://redis.io/docs/"},{"type":"youtube","title":"Redis caching","url":"https://www.youtube.com/results?search_query=redis+tutorial"}]'::jsonb,
  'Cache expensive reads with TTL and invalidation on write'
),
(
  'aws',
  10,
  '[{"type":"docs","title":"AWS getting started","url":"https://aws.amazon.com/getting-started/"},{"type":"youtube","title":"AWS fundamentals","url":"https://www.youtube.com/results?search_query=aws+fundamentals"}]'::jsonb,
  'Deploy a static or containerized demo to one managed service'
),
(
  'kubernetes',
  10,
  '[{"type":"docs","title":"K8s basics","url":"https://kubernetes.io/docs/tutorials/kubernetes-basics/"},{"type":"youtube","title":"Kubernetes intro","url":"https://www.youtube.com/results?search_query=kubernetes+tutorial"}]'::jsonb,
  'Apply a deployment + service manifest to a local cluster'
),
(
  'flutter',
  12,
  '[{"type":"docs","title":"Flutter docs","url":"https://docs.flutter.dev/"},{"type":"youtube","title":"Flutter widgets","url":"https://www.youtube.com/results?search_query=flutter+tutorial"}]'::jsonb,
  'Two-screen app with navigation and a simple stateful form'
),
(
  'php',
  8,
  '[{"type":"docs","title":"PHP manual","url":"https://www.php.net/manual/en/getting-started.php"},{"type":"youtube","title":"PHP basics","url":"https://www.youtube.com/results?search_query=php+tutorial"}]'::jsonb,
  'Tiny router that renders JSON from a sqlite/mysql query'
),
(
  'kotlin',
  10,
  '[{"type":"docs","title":"Kotlin docs","url":"https://kotlinlang.org/docs/home.html"},{"type":"youtube","title":"Kotlin basics","url":"https://www.youtube.com/results?search_query=kotlin+tutorial"}]'::jsonb,
  'Data classes + null-safety exercises with small CLI tools'
),
(
  'swift',
  10,
  '[{"type":"docs","title":"Swift.org docs","url":"https://www.swift.org/documentation/"},{"type":"youtube","title":"Swift UI intro","url":"https://www.youtube.com/results?search_query=swift+tutorial"}]'::jsonb,
  'SwiftUI list + detail flow backed by mock JSON'
),
(
  'c++',
  12,
  '[{"type":"docs","title":"Learn C++","url":"https://en.cppreference.com/w/"},{"type":"youtube","title":"C++ fundamentals","url":"https://www.youtube.com/results?search_query=c%2B%2B+tutorial"}]'::jsonb,
  'Implement a small CLI with vectors, algorithms, and unit tests'
),
(
  'rust',
  12,
  '[{"type":"docs","title":"The Rust Book","url":"https://doc.rust-lang.org/book/"},{"type":"youtube","title":"Rust ownership","url":"https://www.youtube.com/results?search_query=rust+ownership"}]'::jsonb,
  'CLI that parses args, handles errors with Result, and writes a file'
),
(
  'machine learning',
  12,
  '[{"type":"docs","title":"Google ML crash course","url":"https://developers.google.com/machine-learning/crash-course"},{"type":"youtube","title":"ML basics","url":"https://www.youtube.com/results?search_query=machine+learning+basics"}]'::jsonb,
  'Train a baseline classifier on a public tabular dataset'
),
(
  'tensorflow',
  10,
  '[{"type":"docs","title":"TensorFlow tutorials","url":"https://www.tensorflow.org/tutorials"},{"type":"youtube","title":"TensorFlow 2","url":"https://www.youtube.com/results?search_query=tensorflow+tutorial"}]'::jsonb,
  'Image classifier notebook adapted to your own small image folder'
),
(
  'pytorch',
  10,
  '[{"type":"docs","title":"PyTorch tutorials","url":"https://pytorch.org/tutorials/"},{"type":"youtube","title":"PyTorch intro","url":"https://www.youtube.com/results?search_query=pytorch+tutorial"}]'::jsonb,
  'Train a tiny MLP on synthetic data with a train/val split'
)
on conflict ((lower(skill))) do nothing;
