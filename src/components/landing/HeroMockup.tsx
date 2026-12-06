import { CheckCircle2, FileText } from "lucide-react";

function MiniFlowDiagram() {
  const steps = ["Mulai", "Input", "Proses", "Output"];
  return (
    <div className="mt-2 rounded-md border border-slate-200 bg-slate-50/70 p-2">
      <div className="flex items-center justify-between gap-1">
        {steps.map((step, i) => (
          <div key={step} className="flex flex-1 items-center gap-1">
            <div className="flex-1 rounded border border-navy/30 bg-white px-1 py-1 text-center text-[7px] font-semibold text-navy">
              {step}
            </div>
            {i < steps.length - 1 && (
              <span className="text-[8px] text-slate-400">→</span>
            )}
          </div>
        ))}
      </div>
      <p className="mt-1.5 text-center text-[7px] italic text-slate-500">
        Gambar 3.1 Alur Proses Sistem
      </p>
    </div>
  );
}

export function HeroMockup() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      {/* back page for depth */}
      <div className="absolute inset-0 translate-x-3 translate-y-3 rotate-[3deg] rounded-2xl border border-line bg-white/70 shadow-soft" />

      {/* main document card */}
      <div className="relative -rotate-1 overflow-hidden rounded-2xl border border-line bg-white shadow-[0_20px_60px_rgba(30,58,138,.18)]">
        {/* window chrome */}
        <div className="flex items-center gap-2 border-b border-line bg-canvas px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-danger/50" />
          <span className="h-2.5 w-2.5 rounded-full bg-warning/60" />
          <span className="h-2.5 w-2.5 rounded-full bg-brand-emerald/60" />
          <span className="ml-2 flex items-center gap-1 text-[10px] font-medium text-muted">
            <FileText className="h-3 w-3" /> Laporan_Prakerin.docx
          </span>
        </div>

        {/* document body */}
        <div className="px-5 py-4 font-serif text-slate-700 sm:px-6">
          <div className="text-center">
            <p className="text-[8px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Laporan Praktik Kerja Industri
            </p>
            <p className="mt-1 text-[13px] font-bold leading-snug text-slate-900">
              SISTEM INFORMASI AKADEMIK BERBASIS WEB
            </p>
            <p className="mt-1 text-[9px] text-slate-500">
              SMK Negeri 1 • Jurusan RPL
            </p>
          </div>

          <div className="my-3 border-t border-dashed border-slate-200" />

          {/* daftar isi mini */}
          <p className="text-[9px] font-bold uppercase tracking-wide text-navy">
            Daftar Isi
          </p>
          <div className="mt-1 space-y-1">
            {[
              ["BAB I PENDAHULUAN", "1"],
              ["BAB II GAMBARAN UMUM", "8"],
              ["BAB III PEMBAHASAN", "15"],
              ["BAB IV PENUTUP", "32"],
            ].map(([label, page]) => (
              <div key={label} className="flex items-end gap-1 text-[8px]">
                <span className="text-slate-600">{label}</span>
                <span className="mb-0.5 flex-1 border-b border-dotted border-slate-300" />
                <span className="text-slate-500">{page}</span>
              </div>
            ))}
          </div>

          <div className="my-3 border-t border-dashed border-slate-200" />

          {/* bab III snippet */}
          <p className="text-[9px] font-bold uppercase tracking-wide text-navy">
            Bab III — Pembahasan
          </p>
          <p className="mt-1 text-[8px] leading-relaxed text-slate-600">
            Proses pengolahan data dilakukan melalui beberapa tahapan, dimulai
            dari input data siswa, validasi, hingga penyimpanan ke basis data...
          </p>

          <MiniFlowDiagram />

          {/* lampiran photo grid */}
          <p className="mt-3 text-[9px] font-bold uppercase tracking-wide text-navy">
            Lampiran Dokumentasi
          </p>
          <div className="mt-1 grid grid-cols-2 gap-1.5">
            {[1, 2].map((n) => (
              <div key={n} className="overflow-hidden rounded border border-slate-200">
                <div className="flex h-9 items-center justify-center bg-gradient-to-br from-slate-200 to-slate-100">
                  <svg
                    className="h-4 w-4 text-slate-400"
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
                <p className="bg-white px-1 py-0.5 text-center text-[6.5px] text-slate-500">
                  Gambar L.{n} Dokumentasi Kegiatan
                </p>
              </div>
            ))}
          </div>

          <p className="mt-2 text-center text-[7px] text-slate-400">— 15 —</p>
        </div>
      </div>

      {/* floating badges */}
      <div className="absolute -left-2 top-14 flex items-center gap-1.5 rounded-xl border border-brand-emerald/20 bg-white/95 px-2.5 py-1.5 text-[10px] font-bold text-brand-emerald shadow-lift backdrop-blur sm:-left-4 sm:top-16">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Margin 4-4-3-3 Otomatis
      </div>
      <div className="absolute -right-2 bottom-16 flex items-center gap-1.5 rounded-xl border border-brand-emerald/20 bg-white/95 px-2.5 py-1.5 text-[10px] font-bold text-brand-emerald shadow-lift backdrop-blur sm:-right-4">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Auto-Caption Foto
      </div>
    </div>
  );
}
