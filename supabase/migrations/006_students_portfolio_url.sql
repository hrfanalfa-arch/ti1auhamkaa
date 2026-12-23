-- ============================================================
-- TI 1A UHAMKA — Link portofolio per mahasiswa
-- Jalankan di SQL Editor Supabase (aman dijalankan berulang).
-- ============================================================

alter table public.students
  add column if not exists portfolio_url text default '';
