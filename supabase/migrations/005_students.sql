-- ============================================================
-- TI 1A UHAMKA — Tabel Biodata Mahasiswa (dikelola dari dashboard admin)
-- Jalankan file ini di SQL Editor Supabase.
-- ============================================================

create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  nim text not null default '',
  nama text not null,
  panggilan text not null default '',
  domisili text not null default '',
  asal text not null default '',
  space text not null default 'Boys' check (space in ('Girls', 'Boys')),
  kategori text not null default 'Web Dev',
  minat text[] not null default '{}',
  kelompok text not null default '',
  peran_kelas text not null default 'Anggota Kelas',
  motto text not null default '',
  bio text not null default '',
  status text not null default 'AKTIF',
  is_sample boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_students_order
  on public.students (sort_order asc, created_at asc);

alter table public.students enable row level security;

create policy "Public can read students"
  on public.students
  for select
  to anon, authenticated
  using (true);

create policy "Admins can insert students"
  on public.students
  for insert
  to authenticated
  with check (public.is_admin());

create policy "Admins can update students"
  on public.students
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admins can delete students"
  on public.students
  for delete
  to authenticated
  using (public.is_admin());

grant all on public.students to anon, authenticated, service_role;
