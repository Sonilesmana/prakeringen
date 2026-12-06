import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { formatRupiah } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/site-config";

export function MobileStickyCta() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface/95 backdrop-blur md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div className="leading-tight">
          <p className="text-[11px] font-medium text-muted line-through">
            {formatRupiah(SITE_CONFIG.compareAtPrice)}
          </p>
          <p className="text-base font-extrabold text-ink">
            {formatRupiah(SITE_CONFIG.reportPrice)}{" "}
            <span className="text-xs font-medium text-muted">/ Laporan</span>
          </p>
        </div>
        <Link
          href="/register"
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand-emerald px-5 py-3 text-sm font-bold text-white shadow-soft transition-colors hover:bg-brand-emerald/90"
        >
          Buat Sekarang
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
