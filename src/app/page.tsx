import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink">
      <nav className="sticky top-0 z-50 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-navy flex items-center justify-center text-white font-bold text-lg">P</div>
              <span className="font-bold text-xl tracking-tight text-navy">PrakerinGen</span>
            </div>
            <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted">
              <Link href="#" className="hover:text-navy">Beranda</Link>
              <Link href="#fitur" className="hover:text-navy">Fitur</Link>
              <Link href="#harga" className="hover:text-navy">Harga</Link>
              <Link href="#faq" className="hover:text-navy">FAQ</Link>
              <Link
                href="/login"
                className="rounded-xl border border-line bg-navy px-4 py-2 text-sm font-semibold text-white hover:bg-navy/90"
              />
            </div>
            <div className="md:hidden">
              <button className="rounded-xl border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink">Masuk</button>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative px-4 py-12 sm:px-6 sm:py-20 lg:px-8 lg:py-24 overflow-hidden">
          <div className="mx-auto max-w-4xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-navy/20 bg-navy/5 px-3 py-1 text-xs font-semibold text-navy uppercase tracking-wider">
              Siap Digunakan di Kelas
            </span>
            <h1 className="mt-6 text-4xl sm:text-6xl font-bold tracking-tight text-ink text-balance">
              Buat Laporan Prakerin SMK
              <br />
              <span className="text-navy">Otomatis, Lengkap, &amp; Siap Cetak</span>
            </h1>
            <p className="mt-6 text-lg text-muted max-w-2xl mx-auto">
              Hasilkan naskah Bab I–IV berbahasa Indonesia baku, lengkap illustrasi
              teknis dan foto dokumentasi, lalu ekspor ke Microsoft Word (.DOCX) siap
              dikumpulkan ke sekolah.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-xl bg-navy px-8 py-4 text-sm font-semibold text-white shadow-lift hover:bg-navy/90 transition"
              >
                Mulai Buat Laporan →
              </Link>
              <Link
                href="#fitur"
                className="inline-flex items-center justify-center rounded-xl border border-line bg-surface px-8 py-4 text-sm font-semibold text-ink hover:bg-canvas transition"
              >
                Lihat Fitur
              </Link>
            </div>
          </div>

          {/* Decorative preview card */}
          <div className="mt-16 relative mx-auto max-w-4xl">
            <div className="absolute inset-0 bg-gradient-to-b from-navy/5 to-transparent -z-10"></div>
            <div className="rounded-2xl border border-line bg-surface shadow-lg overflow-hidden">
              <div className="bg-canvas p-4 border-b border-line">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-danger/50"></div>
                  <div className="w-3 h-3 rounded-full bg-warning/50"></div>
                  <div className="w-3 h-3 rounded-full bg-success/50"></div>
                  <span className="ml-2 text-xs font-medium text-muted">Laporan_Prakerin.docx</span>
                </div>
              </div>
              <div className="p-6">
                <div className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">Kata Pengantar</div>
                <p className="text-sm text-muted line-clamp-4">
                  Puji syukur penulis panjangkan kepada Allah SWT... Laporan Praktik Kerja Industri ini disusun guna memenuhi tugas PKL kelas XII...
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Fitur */}
        <section id="fitur" className="py-20 border-y border-line bg-surface">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-ink text-balance">Fitur Unggulan</h2>
              <p className="mt-4 text-lg text-muted">Semua yang dibutuhkan siswa untuk menyelesaikan laporan PKL.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: "FileText",
                  title: "Naskah AI Bab I–IV",
                  desc: "Gemini AI menghasilkan naskah laporan formal, detail, dan berbahasa Indonesia baku (PUEBI) minimal 2.500–3.500 kata.",
                },
                {
                  icon: "Image",
                  title: "Ilustrasi & Diagram Teknis",
                  desc: "Gambar ilustrasi otomatis sesuai jurusan (alur kerja, topologi, skema proses) gabung foto dokumentasi unggahanmu.",
                },
                {
                  icon: "FileTypeDoc",
                  title: "Export Word .DOCX",
                  desc: "Unduh file .DOCX siap cetak dengan standar laporan SMK: A4, Times New Roman 12pt, spasi 1.5, rata kanan-kiri.",
                },
              ].map((fitur) => (
                <Card key={fitur.title}>
                  <CardContent className="pt-0">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy/10 text-navy mb-4">
                      {fitur.icon === "FileText" && <FileText className="h-5 w-5" />}
                      {fitur.icon === "Image" && <Image className="h-5 w-5" />}
                      {fitur.icon === "FileTypeDoc" && <FileTypeDoc className="h-5 w-5" />}
                    </div>
                    <h3 className="text-lg font-bold text-ink">{fitur.title}</h3>
                    <p className="mt-2 text-sm text-muted">{fitur.desc}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Harga */}
        <section id="harga" className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-ink text-balance">Harga Transparan</h2>
              <p className="mt-4 text-lg text-muted">Bayar sekali per laporan. Tidak ada biaya tersembunyi.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="relative p-8 border-2 border-navy bg-navy/5">
                <div className="absolute top-0 right-0 px-3 py-1 rounded-bl-xl rounded-tr-xl bg-navy text-white text-xs font-bold uppercase tracking-tighter">POPULER</div>
                <div className="mb-6 text-sm font-medium text-muted uppercase tracking-wider">Paket Laporan Lengkap</div>
                <div className="mb-6">
                  <span className="text-5xl font-bold text-ink">Rp 20.000</span>
                  <span className="text-lg text-muted">/ laporan</span>
                </div>
                <ul className="space-y-3 mb-8 text-sm text-muted">
                  <li className="flex items-center gap-2"><span className="text-success">✔</span> Naskah Bab I–IV lengkap</li>
                  <li className="flex items-center gap-2"><span className="text-success">✔</span> Ilustrasi & diagram teknis</li>
                  <li className="flex items-center gap-2"><span className="text-success">✔</span> Foto dokumentasi (2–6 foto)</li>
                  <li className="flex items-center gap-2"><span className="text-success">✔</span> Export Word .DOCX siap cetak</li>
                  <li className="flex items-center gap-2"><span className="text-success">✔</span> Edit & unduh ulang kapan saja</li>
                </ul>
                <Link href="/login" className="w-full inline-flex items-center justify-center rounded-xl bg-navy px-6 py-3 text-sm font-semibold text-white hover:bg-navy/90 transition">
                  Beli Sekarang →
                </Link>
              </Card>
              <Card className="p-8">
                <div className="mb-6 text-sm font-medium text-muted uppercase tracking-wider">Gratis (Preview)</div>
                <div className="mb-6">
                  <span className="text-5xl font-bold text-ink">Rp 0</span>
                </div>
                <ul className="space-y-3 mb-8 text-sm text-muted">
                  <li className="flex items-center gap-2"><span className="text-muted">✔</span> Form input prakerin</li>
                  <li className="flex items-center gap-2"><span className="text-muted">✔</span> Preview 2 paragraf awal</li>
                  <li className="flex items-center gap-2 text-line-through"><span className="text-danger">✖</span> Generate full laporan</li>
                  <li className="flex items-center gap-2 text-line-through"><span className="text-danger">✖</span> Export Word .DOCX</li>
                </ul>
                <Button variant="outline" className="w-full">Buat Laporan Baru</Button>
              </Card>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-20 border-y border-line bg-surface">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl sm:text-4xl font-bold text-ink text-center mb-12">Pertanyaan Umum</h2>
            <div className="space-y-4">
              {[
                ["Apakah saya harus membayar sebelum generate laporan full?",
                 "Ya. PrakerinGen menerapkan paywall berbasis kredit. Anda dapat mencoba preview gratis, namun generate laporan lengkap, gambar, dan export .DOCX membutuhkan pembayaran Rp 20.000 (1 kredit)."],
                ["Metode pembayaran apa saja yang tersedia?",
                 "Kami menggunakan Midtrans Snap: QRIS, Virtual Account (BCA, BNI, Mandiri, BRI), kartu kredit, dan e-wallet. Tersedia mode demo untuk pengujian lokal."],
                ["Bisakah saya mengedit laporan setelah generate?",
                 "Ya. Setelah unlock, Anda dapat mengedit teks di editor web dan mengunduh file .DOCX kapan saja tanpa membayar lagi."],
                ["Apakah data saya aman?",
                 "Ya. Semua data disimpan di Supabase dengan enkripsi dan Row Level Security (RLS) sehingga hanya Anda yang bisa mengakses laporan Anda."],
              ].map(([q, a]) => (
                <Card key={q}>
                  <CardContent>
                    <h3 className="text-base font-semibold text-ink">{q}</h3>
                    <p className="mt-2 text-sm text-muted">{a}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-navy flex items-center justify-center text-white font-bold">P</div>
            <span className="font-bold text-lg text-navy">PrakerinGen</span>
          </div>
          <p className="text-sm text-muted">© {new Date().getFullYear()} PrakerinGen. Laporan Prakerin PKL SMK Otomatis.</p>
        </div>
      </footer>
    </div>
  );
}

function FileText({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );
}

function Image({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}

function FileTypeDoc({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
    </svg>
  );
}
