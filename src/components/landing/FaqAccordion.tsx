"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

const faqs = [
  {
    q: "Apakah file hasilnya masih bisa diedit lagi kalau ada revisi dari guru pembimbing?",
    a: "Sangat bisa! Hasil akhir berupa file Microsoft Word (.docx) asli, bukan PDF terkunci. Kamu juga bisa mengedit teksnya langsung di editor web kami lalu download ulang secara gratis.",
  },
  {
    q: "Bagaimana kalau saya tidak punya gambar diagram teknis untuk Bab III?",
    a: "Tenang, sistem AI kami akan otomatis membuatkan ilustrasi atau diagram alur kerja yang sesuai dengan jurusan dan kegiatan PKL kamu, lalu menyisipkannya langsung ke Bab III.",
  },
  {
    q: "Apakah saya harus bayar dulu sebelum mengisi data?",
    a: "Tidak. Kamu bisa daftar gratis, mengisi seluruh data PKL, mengunggah foto, dan melihat pratinjau (preview) awalnya terlebih dahulu. Pembayaran hanya dilakukan saat kamu siap men-generate seluruh isi Bab I–IV dan mengunduh file .docx.",
  },
  {
    q: "Pembayarannya pakai apa? Saya tidak punya rekening bank.",
    a: "Bisa bayar pakai QRIS lewat aplikasi DANA, GoPay, ShopeePay, OVO, atau aplikasi e-wallet apa saja. Saldo kredit laporan langsung masuk otomatis dalam hitungan detik setelah pembayaran berhasil.",
  },
];

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {faqs.map((faq, index) => {
        const isOpen = openIndex === index;
        return (
          <div
            key={faq.q}
            className={cn(
              "overflow-hidden rounded-2xl border bg-surface transition-colors",
              isOpen ? "border-navy/30 shadow-soft" : "border-line"
            )}
          >
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : index)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6"
            >
              <span className="text-sm font-semibold text-ink sm:text-base">
                {faq.q}
              </span>
              <ChevronDown
                className={cn(
                  "h-5 w-5 shrink-0 text-navy transition-transform duration-300",
                  isOpen && "rotate-180"
                )}
              />
            </button>
            <div
              className={cn(
                "grid transition-all duration-300 ease-out",
                isOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              )}
            >
              <div className="overflow-hidden">
                <p className="px-5 pb-5 pr-10 text-sm leading-relaxed text-muted sm:px-6">
                  {faq.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
