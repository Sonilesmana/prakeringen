"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type TabId = "cover" | "bab3" | "lampiran";

const tabs: { id: TabId; label: string; short: string }[] = [
  { id: "cover", label: "Cover & Pengesahan", short: "Cover" },
  { id: "bab3", label: "Bab III + Diagram", short: "Bab III" },
  { id: "lampiran", label: "Lampiran Foto", short: "Lampiran" },
];

function Page({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "min-h-[420px] rounded-xl border border-line bg-white p-6 font-serif text-slate-700 shadow-soft sm:p-9",
        className
      )}
    >
      {children}
    </div>
  );
}

function CoverPage() {
  return (
    <Page>
      <div className="flex h-full flex-col items-center text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-500">
          Laporan Praktik Kerja Industri (PKL)
        </p>
        <h3 className="mt-4 text-lg font-bold leading-snug text-slate-900 sm:text-xl">
          PERANCANGAN SISTEM INFORMASI AKADEMIK BERBASIS WEB DI SMK NEGERI 1
          TEKNOLOGI
        </h3>
        <div className="my-6 flex h-16 w-16 items-center justify-center rounded-full border-2 border-navy text-sm font-bold text-navy">
          SMK
        </div>
        <div className="text-xs leading-relaxed text-slate-600">
          <p className="font-semibold uppercase tracking-wide text-slate-500">
            Disusun oleh:
          </p>
          <p className="mt-1 text-sm font-bold text-slate-900">Rizky Pratama</p>
          <p>NIS: 2024001 &nbsp;•&nbsp; Kelas XII RPL 1</p>
        </div>
        <div className="mt-auto pt-8">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-700">
            Yayasan Pendidikan Teknologi
          </p>
          <p className="text-sm font-bold uppercase tracking-wide text-navy">
            SMK Negeri 1 Teknologi
          </p>
          <p className="mt-1 text-xs text-slate-500">Tahun 2026</p>
        </div>
      </div>
    </Page>
  );
}

function PengesahanPage() {
  return (
    <Page>
      <h3 className="text-center text-sm font-bold uppercase tracking-wide text-slate-900">
        Halaman Pengesahan
      </h3>
      <p className="mt-4 text-xs leading-relaxed text-slate-600">
        Laporan Praktik Kerja Industri (PKL) ini disusun oleh{" "}
        <span className="font-semibold text-slate-900">Rizky Pratama</span> (NIS
        2024001) dan telah diperiksa serta disahkan sebagai salah satu syarat
        kelulusan mata pelajaran PKL pada Jurusan Rekayasa Perangkat Lunak.
      </p>
      <div className="mt-8 grid grid-cols-2 gap-4 text-center text-xs">
        <div>
          <p className="text-slate-500">Pembimbing Industri</p>
          <div className="mx-auto mt-12 w-full max-w-[140px] border-t border-slate-400 pt-1">
            <p className="font-semibold text-slate-900">Bpk. Hendra Wijaya</p>
            <p className="text-[10px] text-slate-500">NIP. —</p>
          </div>
        </div>
        <div>
          <p className="text-slate-500">Pembimbing Sekolah</p>
          <div className="mx-auto mt-12 w-full max-w-[140px] border-t border-slate-400 pt-1">
            <p className="font-semibold text-slate-900">Ibu Sari Lestari, S.Kom.</p>
            <p className="text-[10px] text-slate-500">NIP. 19850101 201001 2 001</p>
          </div>
        </div>
      </div>
      <div className="mt-8 text-center text-xs">
        <p className="text-slate-500">Mengetahui,</p>
        <p className="mt-1 text-slate-500">Kepala Sekolah</p>
        <div className="mx-auto mt-10 w-full max-w-[180px] border-t border-slate-400 pt-1">
          <p className="font-semibold text-slate-900">Drs. Ahmad Fauzi, M.Pd.</p>
          <p className="text-[10px] text-slate-500">NIP. 19720312 199803 1 002</p>
        </div>
      </div>
    </Page>
  );
}

const flowSteps = ["Mulai", "Input Data", "Validasi", "Proses", "Laporan"];

function Bab3Page() {
  return (
    <Page>
      <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-navy">
        Bab III
      </p>
      <h3 className="text-base font-bold uppercase tracking-wide text-slate-900">
        Pembahasan
      </h3>
      <h4 className="mt-4 text-sm font-bold text-slate-900">
        3.1 Analisis Proses Kerja
      </h4>
      <p className="mt-2 text-xs leading-relaxed text-slate-600">
        Proses pengolahan data pada sistem dilakukan melalui beberapa tahapan
        yang saling berkaitan. Dimulai dari penginputan data siswa oleh bagian
        administrasi, kemudian sistem melakukan validasi terhadap kelengkapan
        data sebelum diteruskan ke proses penyimpanan pada basis data.
      </p>
      <p className="mt-2 text-xs leading-relaxed text-slate-600">
        Alur kerja tersebut dirancang agar setiap kesalahan input dapat
        terdeteksi lebih awal, sehingga laporan yang dihasilkan menjadi lebih
        akurat dan efisien.
      </p>

      <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
          {flowSteps.map((step, i) => (
            <div key={step} className="flex flex-1 items-center gap-2">
              <div className="flex-1 rounded-md border border-navy/30 bg-white px-2 py-2 text-center text-[10px] font-semibold text-navy shadow-sm">
                {step}
              </div>
              {i < flowSteps.length - 1 && (
                <span className="hidden text-slate-400 sm:inline">→</span>
              )}
            </div>
          ))}
        </div>
        <p className="mt-3 text-center text-[10px] italic text-slate-500">
          Gambar 3.1 Diagram Alur Proses Pengolahan Data
        </p>
      </div>

      <h4 className="mt-4 text-sm font-bold text-slate-900">
        3.2 Hasil dan Kendala
      </h4>
      <p className="mt-2 text-xs leading-relaxed text-slate-600">
        Selama pelaksanaan PKL, penulis berhasil menyelesaikan modul pengolahan
        data siswa. Kendala utama yang dihadapi adalah penyesuaian format data
        lama ke struktur basis data baru, yang kemudian diselesaikan melalui
        proses migrasi bertahap.
      </p>
    </Page>
  );
}

const lampiranPhotos = [
  { no: 1, caption: "Dokumentasi kegiatan input data siswa" },
  { no: 2, caption: "Pendampingan pembimbing industri" },
  { no: 3, caption: "Proses pengujian sistem bersama tim" },
  { no: 4, caption: "Rapat evaluasi mingguan PKL" },
];

const photoGradients = [
  "from-sky-200 to-indigo-100",
  "from-emerald-200 to-teal-100",
  "from-amber-200 to-orange-100",
  "from-violet-200 to-fuchsia-100",
];

function LampiranPage() {
  return (
    <Page>
      <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-navy">
        Lampiran
      </p>
      <h3 className="text-base font-bold uppercase tracking-wide text-slate-900">
        Dokumentasi Kegiatan Prakerin
      </h3>
      <p className="mt-2 text-xs leading-relaxed text-slate-600">
        Foto berikut merupakan dokumentasi kegiatan Praktik Kerja Industri yang
        telah disusun seragam dengan rasio 4:3 dan keterangan gambar otomatis.
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {lampiranPhotos.map((photo, i) => (
          <figure key={photo.no} className="overflow-hidden rounded-md border border-slate-200">
            <div
              className={cn(
                "flex aspect-[4/3] items-center justify-center bg-gradient-to-br",
                photoGradients[i]
              )}
            >
              <svg
                className="h-7 w-7 text-white/80"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </div>
            <figcaption className="bg-white px-2 py-1.5 text-center text-[10px] leading-snug text-slate-500">
              Gambar L.{photo.no} {photo.caption}
            </figcaption>
          </figure>
        ))}
      </div>
    </Page>
  );
}

export function DocumentPreview() {
  const [active, setActive] = useState<TabId>("cover");

  return (
    <div>
      <div
        role="tablist"
        aria-label="Contoh hasil dokumen"
        className="flex gap-2 overflow-x-auto pb-1 sm:justify-center"
      >
        {tabs.map((tab) => {
          const isActive = active === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => setActive(tab.id)}
              className={cn(
                "whitespace-nowrap rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all",
                isActive
                  ? "border-navy bg-navy text-white shadow-soft"
                  : "border-line bg-surface text-muted hover:border-navy/30 hover:text-navy"
              )}
            >
              <span className="hidden sm:inline">{tab.label}</span>
              <span className="sm:hidden">{tab.short}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-6">
        {active === "cover" && (
          <div className="grid gap-5 md:grid-cols-2">
            <CoverPage />
            <PengesahanPage />
          </div>
        )}
        {active === "bab3" && <Bab3Page />}
        {active === "lampiran" && <LampiranPage />}
      </div>
    </div>
  );
}
