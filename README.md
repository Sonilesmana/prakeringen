# PrakerinGen

SaaS Pembuat Laporan Praktik Kerja Industri (Prakerin / PKL) SMK otomatis lengkap dengan gambar/ilustrasi dan sistem paywall berbasis kredit (wajib bayar sebelum generate full laporan).

## Tech Stack
- **Framework:** Next.js 14 (App Router, TypeScript)
- **Styling:** Tailwind CSS + Lucide React
- **Backend/Auth/Database:** Supabase (`@supabase/supabase-js` & `@supabase/ssr`)
- **AI:** Google Generative AI (`gemini-2.5-flash` + `imagen-3.0-generate-002`)
- **DOCX:** `docx` + `file-saver`
- **Payment:** Midtrans Snap API (QRIS & VA), sandbox/demo mode

## Struktur Folder
```
supabase/schema.sql   # Skema DB + RLS + trigger profil
src/app/              # App Router (pages & API routes)
src/lib/              # Supabase client, Midtrans, DOCX generator, utils
src/components/       # UI komponen
.env.example          # Contoh variabel lingkungan
```

## Setup Supabase
1. Buat project baru di [Supabase](https://supabase.com).
2. Jalankan isi file `supabase/schema.sql` di SQL Editor Supabase.
3. Buat Storage bucket bernama `report-images` (set sebagai **Public**).
4. Aktifkan Google OAuth di Authentication → Providers (opsional).
5. Tambahkan Redirect URL: `http://localhost:3000/auth/callback` dan production URL.

## Environment
Salin `.env.example` menjadi `.env.local` dan isi semua variabel:

```bash
cp .env.example .env.local
```

Variabel wajib:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `GEMINI_API_KEY`
- `MIDTRANS_SERVER_KEY`
- `NEXT_PUBLIC_MIDTRANS_CLIENT_KEY`
- `NEXT_PUBLIC_PAYMENT_MODE` (SANDBOX / PRODUCTION)
- `NEXT_PUBLIC_APP_URL`

## Run Lokal
```bash
npm install
npm run dev
```
Buka `http://localhost:3000`.

## Build (Vercel)
```bash
npm run build
```
Pastikan tidak ada error TypeScript / ESLint. Deploy ke Vercel dan set semua env vars di Project Settings → Environment Variables.

## Midtrans Webhook (Production)
Daftarkan URL webhook di Midtrans Dashboard ke:
```
https://<app-vercel>.vercel.app/api/payment/webhook
```

## Lisensi
Internal / pendidikan.
