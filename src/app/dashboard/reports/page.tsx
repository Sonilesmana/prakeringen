import { createServiceSupabaseClient } from "@/lib/supabase/service";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import Link from "next/link";

export const dynamic = "force-dynamic";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, FileText, Download, Lock } from "lucide-react";

export default async function ReportsPage() {
  const supabase = createServerSupabaseClient();
  const service = createServiceSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const { data: reports } = await service
    .from("reports")
    .select("id, title, is_unlocked, created_at")
    .eq("user_id", session?.user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-ink">Laporan Saya</h1>
          <p className="text-muted">Kelola dan unduh laporan Prakerin Anda.</p>
        </div>
        <Link href="/dashboard/create">
          <Button>Buat Laporan Baru</Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Laporan</CardTitle>
        </CardHeader>
        <CardContent>
          {(reports?.length ?? 0) === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="mx-auto w-12 h-12 text-muted mb-3" />
              <h3 className="text-md font-medium text-ink">Belum ada laporan</h3>
              <p className="text-muted text-sm">Buat laporan pertama Anda untuk memulai.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {(reports ?? []).map((r) => (
                <div key={r.id} className="flex items-center justify-between p-4 rounded-xl border border-line hover:bg-navy/5 transition group">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-canvas flex items-center justify-center text-navy">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-ink group-hover:text-navy">{r.title}</div>
                      <div className="text-xs text-muted">
                        {new Date(r.created_at).toLocaleDateString("id-ID")}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-semibold rounded-full px-2.5 py-1 border ${
                      r.is_unlocked
                        ? "bg-success/50 border-success/20 text-success"
                        : "bg-warning/50 border-warning/20 text-warning"
                    }`}>
                      {r.is_unlocked ? "Siap Unduh" : "Terkunci"}
                    </span>
                    {r.is_unlocked ? (
                      <Link href={`/dashboard/reports/${r.id}`}>
                        <Button size="sm" className="flex items-center gap-1.5 text-xs px-3 py-2">
                          <Download className="w-3 h-3" /> Buka &amp; Unduh
                        </Button>
                      </Link>
                    ) : (
                      <Link href={`/dashboard/reports/${r.id}`}>
                        <Button size="sm" className="flex items-center gap-1.5 text-xs px-3 py-2 text-muted border border-line hover:bg-navy/5">
                          <Lock className="w-3 h-3" /> Bayar
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
