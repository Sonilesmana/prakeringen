import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createServiceSupabaseClient } from "@/lib/supabase/service";
import { redirect } from "next/navigation";
import { notFound } from "next/navigation";

export const dynamic = "force-dynamic";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatRupiah } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/site-config";
import { Download, FileText, Lock, Edit, Copy } from "lucide-react";

export default async function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createServerSupabaseClient();
  const service = createServiceSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const { data: report, error } = await service
    .from("reports")
    .select("*")
    .eq("id", id)
    .eq("user_id", session?.user.id)
    .single();

  if (error || !report) return notFound();

  const student: any = report.student_data;
  const content: any = report.generated_content;
  const images: any[] = report.images || [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {!report.is_unlocked ? (
        <PaywallBlock title={report.title} />
      ) : (
        <>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-ink">{report.title}</h1>
              <p className="text-muted">
                Dibuat pada{" "}
                {new Date(report.created_at).toLocaleDateString("id-ID")}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button onClick={() => navigator.clipboard.writeText(window.location.href)}>
                <Copy className="w-4 h-4" /> Salin Tautan
              </Button>
              <DownloadReportButton id={report.id} />
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Identitas Siswa</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-1">
                <span className="text-muted">Nama</span>
                <span className="text-ink">{student.nama}</span>
              </div>
              <div className="space-y-1">
                <span className="text-muted">NIS</span>
                <span className="text-ink">{student.nis}</span>
              </div>
              <div className="space-y-1">
                <span className="text-muted">Jurusan / KK</span>
                <span className="text-ink">
                  {student.jurusan} / {student.kompetensi_keahlian}
                </span>
              </div>
              <div className="space-y-1">
                <span className="text-muted">Sekolah</span>
                <span className="text-ink">{student.nama_sekolah}</span>
              </div>
              <div className="space-y-1">
                <span className="text-muted">Perusahaan</span>
                <span className="text-ink">{student.nama_perusahaan}</span>
              </div>
              <div className="space-y-1">
                <span className="text-muted">Periode</span>
                <span className="text-ink">
                  {student.periode_mulai} s.d {student.periode_selesai}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Isi Laporan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <section className="prose-prose max-w-none">
                <h2 className="text-xl font-bold text-navy mb-3">Kata Pengantar</h2>
                <div className="whitespace-pre-wrap text-ink/90 leading-relaxed">
                  {content.kata_pengantar || "-"}
                </div>
              </section>

              <section className="prose-prose max-w-none">
                <h2 className="text-xl font-bold text-navy mb-3">BAB I – PENDAHULUAN</h2>
                <div className="whitespace-pre-wrap text-ink/90 leading-relaxed">
                  {content.bab_i || "-"}
                </div>
              </section>

              <section className="prose-prose max-w-none">
                <h2 className="text-xl font-bold text-navy mb-3">BAB II – GAMBARAN UMUM PERUSAHAAN</h2>
                <div className="whitespace-pre-wrap text-ink/90 leading-relaxed">
                  {content.bab_ii || "-"}
                </div>
              </section>

              <section className="prose-prose max-w-none">
                <h2 className="text-xl font-bold text-navy mb-3">BAB III – PEMBAHASAN</h2>
                <div className="whitespace-pre-wrap text-ink/90 leading-relaxed">
                  {content.bab_iii || "-"}
                </div>
              </section>

              <section className="prose-prose max-w-none">
                <h2 className="text-xl font-bold text-navy mb-3">BAB IV – PENUTUP</h2>
                <div className="whitespace-pre-wrap text-ink/90 leading-relaxed">
                  {content.bab_iv || "-"}
                </div>
              </section>

              {images.length > 0 && (
                <section className="prose-prose max-w-none">
                  <h2 className="text-xl font-bold text-navy mb-3">Dokumentasi &amp; Ilustrasi</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {images.map((img, i) => (
                      <div key={i} className="flex flex-col items-center gap-2">
                        <img
                          src={img.url}
                          alt={img.caption}
                          className="w-full max-w-md rounded-xl border border-line object-cover"
                        />
                        <span className="text-xs text-muted text-center">{img.caption || `Gambar ${i + 1}`}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function PaywallBlock({ title }: { title: string }) {
  return (
    <Card className="p-10 text-center border-2 border-dashed border-navy bg-navy/5">
      <Lock className="mx-auto w-16 h-16 text-navy mb-4" />
      <h2 className="text-2xl font-bold text-navy mb-2">Laporan Terkunci</h2>
      <p className="text-muted mb-6 max-w-sm mx-auto">
        {title} belum dapat diakses penuh. Lakukan pembayaran{" "}
        {formatRupiah(SITE_CONFIG.reportPrice)} untuk membuka laporan lengkap,
        gambar, dan export .DOCX.
      </p>
    </Card>
  );
}

function DownloadReportButton({ id }: { id: string }) {
  return (
    <Button className="bg-navy text-white px-6 py-2.5 text-sm font-semibold flex items-center gap-2 hover:bg-navy/90 transition">
      <Download className="w-4 h-4" /> Unduh .DOCX
    </Button>
  );
}
