-- DevX AutoPost state table. Run in Supabase SQL editor (existing project OK, isolated prefix).
create table if not exists public.devx_state (
  id text primary key,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.devx_state enable row level security;
-- No anon/authenticated policies: only service_role (server) can read/write.
grant select, insert, update on public.devx_state to service_role;
