-- Supabase PostgreSQL Schema for Sri Maruthi English Medium Pre Primary School ERP
create table if not exists public.school_erp_store (
  id text primary key,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.school_erp_store enable row level security;

drop policy if exists "Allow anon read/write school_erp_store" on public.school_erp_store;
create policy "Allow anon read/write school_erp_store"
on public.school_erp_store
for all
to anon, authenticated
using (true)
with check (true);
