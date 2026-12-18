create table if not exists public.school_erp_store (
  id text primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.school_erp_store enable row level security;

drop policy if exists "allow_anon_select" on public.school_erp_store;
create policy "allow_anon_select" on public.school_erp_store
  for select using (true);

drop policy if exists "allow_anon_insert" on public.school_erp_store;
create policy "allow_anon_insert" on public.school_erp_store
  for insert with check (true);

drop policy if exists "allow_anon_update" on public.school_erp_store;
create policy "allow_anon_update" on public.school_erp_store
  for update using (true) with check (true);

drop policy if exists "allow_anon_delete" on public.school_erp_store;
create policy "allow_anon_delete" on public.school_erp_store
  for delete using (true);
