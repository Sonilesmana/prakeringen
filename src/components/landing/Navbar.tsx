import Link from "next/link";
import { FileText } from "lucide-react";

const navLinks = [
  { href: "#cara-kerja", label: "Cara Kerja" },
  { href: "#contoh", label: "Contoh Hasil" },
  { href: "#harga", label: "Harga" },
  { href: "#faq", label: "FAQ" },
];

export function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b border-line bg-surface/90 backdrop-blur supports-[backdrop-filter]:bg-surface/75">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-3">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy text-white shadow-soft">
              <FileText className="h-5 w-5" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-lg font-bold tracking-tight text-navy">
                PrakerinGen
              </span>
              <span className="mt-1 inline-flex w-fit items-center rounded-full bg-brand-emerald/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-emerald">
                AI + Auto DOCX
              </span>
            </span>
          </Link>

          <div className="hidden items-center gap-7 text-sm font-medium text-muted lg:flex">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-navy"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="hidden rounded-xl px-4 py-2 text-sm font-semibold text-ink transition-colors hover:bg-canvas sm:inline-flex"
            >
              Masuk
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center justify-center rounded-xl bg-brand-emerald px-4 py-2.5 text-sm font-bold text-white shadow-soft transition-colors hover:bg-brand-emerald/90"
            >
              <span className="hidden sm:inline">Buat Laporan Sekarang</span>
              <span className="sm:hidden">Buat Laporan</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
