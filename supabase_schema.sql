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

insert into storage.buckets (id, name, public)
values ('school-media', 'school-media', true)
on conflict (id) do nothing;

drop policy if exists "Public read school-media" on storage.objects;
create policy "Public read school-media"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'school-media');

drop policy if exists "Public upload school-media" on storage.objects;
create policy "Public upload school-media"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'school-media');
