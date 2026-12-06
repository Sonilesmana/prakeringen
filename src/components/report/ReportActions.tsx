"use client";

import { Copy, Download } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ReportActions({ id }: { id: string }) {
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // diabaikan bila clipboard tidak tersedia
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="outline" onClick={copyLink} className="gap-2">
        <Copy className="h-4 w-4" /> Salin Tautan
      </Button>
      <a
        href={`/api/reports/${id}/docx`}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy/90"
      >
        <Download className="h-4 w-4" /> Unduh .DOCX
      </a>
    </div>
  );
}
