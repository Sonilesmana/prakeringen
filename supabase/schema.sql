-- ============================================================================
-- PrakerinGen — Supabase Schema
-- SaaS Pembuat Laporan Prakerin (PKL) SMK Otomatis + Gambar & Paywall
-- ============================================================================
-- Jalankan seluruh skrip ini di SQL Editor Supabase Project Anda.
-- Pastikan extension `pgcrypto` tersedia untuk gen_random_uuid().
-- ============================================================================

-- Enable UUID extension (default in Supabase, but explicit is safe)
create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. profiles
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  school_name text,
  credits integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Policies: user bisa membaca/mengedit profilnya sendiri
create policy "profiles_select_own"
  on public.profiles for select
  using ( auth.uid() = id );

create policy "profiles_update_own"
  on public.profiles for update
  using ( auth.uid() = id )
  with check ( auth.uid() = id );

-- Service role (server) bisa melakukan semuanya
create policy "profiles_service_role_all"
  on public.profiles for all
  using ( auth.role() = 'service_role' )
  with check ( auth.role() = 'service_role' );

-- ---------------------------------------------------------------------------
-- 2. transactions
-- ---------------------------------------------------------------------------
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  order_id text unique not null,
  amount integer not null,
  credits_added integer not null default 1,
  status text not null default 'PENDING' check (status in ('PENDING','PAID','FAILED','EXPIRED')),
  snap_token text,
  payment_type text,
  created_at timestamptz not null default now()
);

alter table public.transactions enable row level security;

create policy "transactions_select_own"
  on public.transactions for select
  using ( auth.uid() = user_id );

create policy "transactions_insert_own"
  on public.transactions for insert
  with check ( auth.uid() = user_id );

create policy "transactions_service_role_all"
  on public.transactions for all
  using ( auth.role() = 'service_role' )
  with check ( auth.role() = 'service_role' );

-- ---------------------------------------------------------------------------
-- 3. reports
-- ---------------------------------------------------------------------------
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  student_data jsonb not null default '{}'::jsonb,
  generated_content jsonb not null default '{}'::jsonb,
  images jsonb not null default '[]'::jsonb,
  is_unlocked boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.reports enable row level security;

create policy "reports_select_own"
  on public.reports for select
  using ( auth.uid() = user_id );

create policy "reports_insert_own"
  on public.reports for insert
  with check ( auth.uid() = user_id );

create policy "reports_update_own"
  on public.reports for update
  using ( auth.uid() = user_id )
  with check ( auth.uid() = user_id );

create policy "reports_service_role_all"
  on public.reports for all
  using ( auth.role() = 'service_role' )
  with check ( auth.role() = 'service_role' );

-- ---------------------------------------------------------------------------
-- 4. Trigger: otomatis buat profil saat user baru terdaftar di auth.users
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (
    id,
    email,
    full_name,
    school_name,
    credits,
    created_at
  ) values (
    new.id,
    new.email,
    coalesce(raw_user_meta_data->>'full_name', new.email),
    '',
    0,
    now()
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 5. Indexes untuk performa query
-- ---------------------------------------------------------------------------
create index if not exists idx_transactions_user_id on public.transactions(user_id);
create index if not exists idx_transactions_order_id on public.transactions(order_id);
create index if not exists idx_transactions_status on public.transactions(status);
create index if not exists idx_reports_user_id on public.reports(user_id);
create index if not exists idx_reports_created_at on public.reports(created_at desc);

-- ---------------------------------------------------------------------------
-- 6. Storage bucket: report-images (public)
-- ---------------------------------------------------------------------------
-- Catatan: Bucket sebaiknya dibuat melalui Dashboard Supabase (Storage -> Bucket)
-- atau via SQL berikut jika service role diizinkan:
insert into storage.buckets (id, name, public)
values ('report-images', 'report-images', true)
on conflict (id) do nothing;

-- Policy storage: siapa pun bisa baca (public), user terautentikasi bisa upload
create policy if not exists "report-images_public_select"
  on storage.objects for select
  using ( bucket_id = 'report-images' );

create policy if not exists "report-images_auth_insert"
  on storage.objects for insert
  with check (
    bucket_id = 'report-images'
    and auth.role() = 'authenticated'
  );

create policy if not exists "report-images_auth_update_own"
  on storage.objects for update
  using (
    bucket_id = 'report-images'
    and auth.uid() = owner::uuid
  );

create policy if not exists "report-images_auth_delete_own"
  on storage.objects for delete
  using (
    bucket_id = 'report-images'
    and auth.uid() = owner::uuid
  );

-- ============================================================================
-- Selesai. Selanjutnya:
-- 1. Konfigurasi Google OAuth di Auth -> Providers (opsional).
-- 2. Konfigurasi Redirect URLs: http://localhost:3000/auth/callback
--    dan https://<app>.vercel.app/auth/callback
-- 3. Deploy ke Vercel dan set semua env vars dari .env.example
-- ============================================================================
