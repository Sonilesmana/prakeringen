import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Download,
  FileType2,
  ListChecks,
  Lock,
  MessageCircle,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import { Navbar } from "@/components/landing/Navbar";
import { HeroMockup } from "@/components/landing/HeroMockup";
import { DocumentPreview } from "@/components/landing/DocumentPreview";
import { FaqAccordion } from "@/components/landing/FaqAccordion";
import { MobileStickyCta } from "@/components/landing/MobileStickyCta";
import { formatRupiah } from "@/lib/utils";
import {
  SITE_CONFIG,
  getDiscountPercent,
  getWhatsAppUrl,
} from "@/lib/site-config";

const manualPainPoints = [
  "Bingung merangkai kalimat baku untuk Bab I sampai Bab IV.",
  "Margin, spasi 1.5, dan nomor halaman sering berantakan saat di-print.",
  "Ukuran foto dokumentasi beda-beda dan susah dirapikan di Word.",
  "Butuh waktu 3–7 hari penuh begadang.",
];

const smartBenefits = [
  "Bahasa Indonesia formal baku (PUEBI) otomatis tersusun rapi.",
  "Format Word (.docx) otomatis mengikuti standar laporan SMK (A4, 4-4-3-3).",
  "Foto kegiatan otomatis terpotong seragam 4:3 + caption otomatis dari AI.",
  "Dilengkapi ilustrasi/diagram alur kerja teknis di Bab III.",
];

const steps = [
  {
    icon: ListChecks,
    title: "Isi Data & Poin Kegiatan",
    tag: "Gratis",
    desc: "Masukkan identitas sekolah, tempat DU/DI, dan catatan singkat pekerjaanmu selama PKL.",
  },
  {
    icon: Wand2,
    title: "Cek Preview & Buka Kunci",
    tag: "QRIS / E-Wallet",
    desc: "Lihat cuplikan Bab I dan struktur laporanmu secara gratis. Lakukan pembayaran instan via QRIS / E-Wallet untuk membuka seluruh isi laporan.",
  },
  {
    icon: Download,
    title: "Generate Penuh & Download .DOCX",
    tag: "Siap Print",
    desc: "AI menghasilkan Bab I–IV lengkap, gambar ilustrasi teknis, dan lampiran foto. Unduh file Word-nya dan kamu tetap bebas mengeditnya di HP/Laptop!",
  },
];

const pricingBenefits = [
  "Full Naskah Akademis (Cover, Pengesahan, Kata Pengantar, Daftar Isi, Bab I – Bab IV)",
  "Otomatis Generate Ilustrasi / Diagram Teknis Bab III",
  "Auto-Layout & Caption hingga 6 Foto Dokumentasi Kegiatan",
  "Export ke File Microsoft Word (.DOCX) Editable",
  "Format Standar SMK (Kertas A4, Font Times New Roman 12pt, Margin 4-4-3-3)",
  "Tersimpan di Akun (Bisa diedit & download ulang kapan saja)",
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas pb-20 text-ink md:pb-0">
      <Navbar />

      <main className="flex-1">
        {/* ===================== HERO ===================== */}
        <section className="relative overflow-hidden">
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-navy/5 blur-3xl" />
            <div className="absolute -left-24 top-40 h-72 w-72 rounded-full bg-brand-emerald/10 blur-3xl" />
          </div>

          <div className="mx-auto grid max-w-7xl gap-12 px-4 py-10 sm:px-6 sm:py-16 lg:grid-cols-2 lg:items-center lg:gap-10 lg:px-8 lg:py-24">
            <div className="text-center lg:text-left">
              <span className="inline-flex items-start gap-2 rounded-2xl border border-navy/15 bg-navy/5 px-3 py-1.5 text-left text-[11px] font-semibold leading-relaxed text-navy sm:text-xs">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Standar Penulisan Laporan SMK Indonesia (A4 • Margin 4-4-3-3 •
                Times New Roman 12pt)
              </span>

              <h1 className="mt-5 text-3xl font-extrabold leading-[1.15] tracking-tight text-ink sm:text-4xl lg:text-5xl">
                Laporan Prakerin Lengkap Bab I–IV + Gambar{" "}
                <span className="text-navy">Jadi dalam 5 Menit.</span>{" "}
                <span className="text-emerald-600">
                  Siap Print, Bebas Pusing Revisi!
                </span>
              </h1>

              <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-muted sm:text-base lg:mx-0">
                Cukup ketik poin kegiatan PKL harianmu dan unggah foto
                dokumentasi. AI kami menyusun naskah akademis baku sesuai PUEBI,
                membuat diagram teknis otomatis, dan merapikannya ke file
                Microsoft Word (.DOCX) siap cetak.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
                <Link
                  href="/register"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-emerald px-6 py-4 text-sm font-bold text-white shadow-lift transition-colors hover:bg-brand-emerald/90"
                >
                  Coba Buat &amp; Lihat Preview Gratis
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="#contoh"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-6 py-4 text-sm font-semibold text-ink transition-colors hover:bg-canvas"
                >
                  Lihat Contoh Dokumen Jadi
                </Link>
              </div>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-xs text-muted lg:justify-start">
                <Lock className="h-3.5 w-3.5" />
                Tanpa langganan bulanan • Bayar{" "}
                {formatRupiah(SITE_CONFIG.reportPrice)} hanya jika cocok dengan
                preview-nya.
              </p>
            </div>

            <div className="relative">
              <HeroMockup />
            </div>
          </div>
        </section>

        {/* ===================== PAIN POINTS ===================== */}
        <section className="border-y border-line bg-surface py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <h2 className="text-2xl font-bold tracking-tight text-ink text-balance sm:text-3xl lg:text-4xl">
                Kenapa Harus Begadang Ngetik Manual Kalau Bisa Selesai Sebelum
                Kopi Dingin?
              </h2>
              <p className="mt-4 text-sm text-muted sm:text-base">
                Bandingkan cara lama yang menyita waktu dengan cara cerdas yang
                menghemat tenaga.
              </p>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {/* Manual */}
              <div className="rounded-2xl border border-line bg-canvas p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-danger/10 text-danger">
                    <AlertTriangle className="h-5 w-5" />
                  </span>
                  <h3 className="text-lg font-bold text-ink">
                    Ngetik Manual{" "}
                    <span className="text-sm font-medium text-muted">
                      (Cara Lama)
                    </span>
                  </h3>
                </div>
                <ul className="mt-5 space-y-3">
                  {manualPainPoints.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-danger/10">
                        <X className="h-3.5 w-3.5 text-danger" />
                      </span>
                      <span className="text-sm leading-relaxed text-muted">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* PrakerinGen */}
              <div className="relative rounded-2xl border-2 border-brand-emerald bg-brand-emerald/[0.04] p-6 shadow-soft sm:p-8">
                <span className="absolute right-4 top-4 rounded-full bg-brand-emerald px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                  Cara Cerdas
                </span>
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-emerald/15 text-brand-emerald">
                    <Sparkles className="h-5 w-5" />
                  </span>
                  <h3 className="text-lg font-bold text-ink">
                    Pakai PrakerinGen{" "}
                    <span className="text-sm font-medium text-muted">
                      (Cara Cerdas)
                    </span>
                  </h3>
                </div>
                <ul className="mt-5 space-y-3">
                  {smartBenefits.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-emerald/15">
                        <Check className="h-3.5 w-3.5 text-brand-emerald" />
                      </span>
                      <span className="text-sm font-medium leading-relaxed text-ink">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ===================== CARA KERJA ===================== */}
        <section id="cara-kerja" className="scroll-mt-20 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-emerald">
                Cara Kerja
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink text-balance sm:text-3xl lg:text-4xl">
                Cukup 3 Langkah Mudah Sampai File Word Siap Cetak
              </h2>
            </div>

            <div className="mt-12 grid gap-5 md:grid-cols-3">
              {steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="relative rounded-2xl border border-line bg-surface p-6 shadow-soft transition-shadow hover:shadow-lift"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy/5 text-navy">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="text-3xl font-black text-navy/10">
                        0{index + 1}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-ink">
                      {step.title}
                    </h3>
                    <span className="mt-2 inline-flex rounded-full bg-brand-emerald/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      {step.tag}
                    </span>
                    <p className="mt-3 text-sm leading-relaxed text-muted">
                      {step.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ===================== CONTOH HASIL ===================== */}
        <section
          id="contoh"
          className="scroll-mt-20 border-y border-line bg-surface py-16 sm:py-20"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-emerald">
                Contoh Hasil
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink text-balance sm:text-3xl lg:text-4xl">
                Intip Isi Laporan yang Akan Kamu Dapatkan
              </h2>
              <p className="mt-4 text-sm text-muted sm:text-base">
                Klik tab di bawah untuk melihat contoh halaman asli hasil
                generate — dari cover resmi sampai lampiran foto.
              </p>
            </div>

            <div className="mt-10">
              <DocumentPreview />
            </div>

            <p className="mt-5 text-center text-xs text-muted">
              *Contoh di atas adalah pratinjau. Isi asli menyesuaikan data PKL dan
              jurusanmu.
            </p>
          </div>
        </section>

        {/* ===================== HARGA ===================== */}
        <section id="harga" className="scroll-mt-20 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-emerald">
                Harga
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink text-balance sm:text-3xl lg:text-4xl">
                Harga Pelajar, Kualitas Maksimal
              </h2>
              <p className="mt-4 text-sm text-muted sm:text-base">
                Sekali bayar untuk satu laporan utuh. Tidak ada biaya tersembunyi
                atau langganan otomatis.
              </p>
            </div>

            <div className="mx-auto mt-10 max-w-lg">
              <div className="relative overflow-hidden rounded-3xl border-2 border-brand-emerald bg-surface p-6 shadow-lift sm:p-8">
                <div
                  aria-hidden
                  className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-brand-emerald/10"
                />
                <span className="inline-flex rounded-full bg-brand-emerald px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                  Paling Hemat
                </span>
                <h3 className="mt-4 text-lg font-bold text-ink">
                  Paket Laporan Prakerin Lengkap
                </h3>

                <div className="mt-3 flex flex-wrap items-end gap-2">
                  <span className="text-base font-medium text-muted line-through">
                    {formatRupiah(SITE_CONFIG.compareAtPrice)}
                  </span>
                  <span className="text-4xl font-extrabold text-ink">
                    {formatRupiah(SITE_CONFIG.reportPrice)}
                  </span>
                  <span className="pb-1 text-sm font-medium text-muted">
                    / laporan
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  Harga jasa ketik biasa {formatRupiah(SITE_CONFIG.compareAtPrice)}{" "}
                  — hemat {getDiscountPercent()}%.
                </p>

                <ul className="mt-6 space-y-3">
                  {pricingBenefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-emerald" />
                      <span className="text-sm leading-relaxed text-ink">
                        {benefit}
                      </span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/register"
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-emerald px-6 py-4 text-sm font-bold text-white shadow-soft transition-colors hover:bg-brand-emerald/90"
                >
                  Buat Laporan Sekarang —{" "}
                  {formatRupiah(SITE_CONFIG.reportPrice)}
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <div className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-canvas px-3 py-2 text-center text-[11px] font-medium text-muted">
                  <CreditCard className="h-3.5 w-3.5 shrink-0 text-navy" />
                  Mendukung QRIS • GoPay • DANA • ShopeePay • OVO • Transfer Bank
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ===================== FAQ ===================== */}
        <section
          id="faq"
          className="scroll-mt-20 border-y border-line bg-surface py-16 sm:py-20"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-brand-emerald">
                FAQ
              </span>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-ink text-balance sm:text-3xl lg:text-4xl">
                Pertanyaan yang Sering Ditanyakan Siswa
              </h2>
            </div>
            <div className="mt-10">
              <FaqAccordion />
            </div>
          </div>
        </section>

        {/* ===================== BOTTOM CTA ===================== */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-3xl bg-navy px-6 py-12 text-center shadow-lift sm:px-12 sm:py-16">
              <div
                aria-hidden
                className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/10"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute -bottom-20 -right-10 h-56 w-56 rounded-full bg-brand-emerald/20"
              />
              <h2 className="relative text-2xl font-bold tracking-tight text-white text-balance sm:text-3xl lg:text-4xl">
                Deadline Sidang atau Pengumpulan Laporan Sudah Dekat?
              </h2>
              <p className="relative mx-auto mt-3 max-w-2xl text-sm text-white/80 sm:text-base">
                Jangan buang waktu pusing memikirkan format dan kata-kata.
                Selesaikan draf laporanmu sekarang juga.
              </p>
              <Link
                href="/register"
                className="relative mt-7 inline-flex items-center justify-center gap-2 rounded-xl bg-white px-7 py-4 text-sm font-bold text-navy shadow-soft transition-transform hover:-translate-y-0.5"
              >
                Mulai Buat Laporan Gratis
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* ===================== FOOTER ===================== */}
      <footer className="border-t border-line bg-surface py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-white">
                <FileType2 className="h-5 w-5" />
              </span>
              <div>
                <p className="text-lg font-bold leading-none text-navy">
                  PrakerinGen
                </p>
                <p className="mt-1 text-xs text-muted">
                  Laporan Prakerin PKL SMK Otomatis
                </p>
              </div>
            </div>

            <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-medium text-muted">
              <Link href="#" className="transition-colors hover:text-navy">
                Syarat &amp; Ketentuan
              </Link>
              <Link href="#" className="transition-colors hover:text-navy">
                Kebijakan Privasi
              </Link>
              <a
                href={getWhatsAppUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 transition-colors hover:text-brand-emerald"
              >
                <MessageCircle className="h-4 w-4" />
                Kontak Bantuan WhatsApp
              </a>
            </nav>
          </div>

          <div className="mt-6 border-t border-line pt-6">
            <p className="text-center text-xs text-muted md:text-left">
              © {new Date().getFullYear()} PrakerinGen. Laporan Prakerin PKL SMK
              Otomatis. Dibuat dengan ❤️ untuk siswa SMK Indonesia.
            </p>
          </div>
        </div>
      </footer>

      <MobileStickyCta />
    </div>
  );
}
