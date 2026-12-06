import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createServiceSupabaseClient } from "@/lib/supabase/service";
import { formatRupiah } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/site-config";

export const dynamic = "force-dynamic";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreditCard, Users, FileText, RefreshCw } from "lucide-react";

export default async function DashboardPage() {
  const supabase = createServerSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  const service = createServiceSupabaseClient();
  const { data: profile } = await service
    .from("profiles")
    .select("*")
    .eq("id", session?.user.id)
    .single();

  const { data: reports } = await service
    .from("reports")
    .select("id, title, is_unlocked, created_at")
    .eq("user_id", session?.user.id)
    .order("created_at", { ascending: false });

  const credits = profile?.credits ?? 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-ink">Selamat Datang, {profile?.full_name ?? session?.user.email}</h1>
        <p className="text-muted">Kelola laporan Prakerin dan kredit generate Anda.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard title="Kredit Anda" value={credits} label="kuota generate laporan" icon={<CreditCard className="w-5 h-5" />} color="navy" />
        <StatCard title="Laporan" value={reports?.length ?? 0} label="laporan yang dibuat" icon={<FileText className="w-5 h-5" />} color="ink" />
        <StatCard title="Terunlock" value={(reports?.filter((r) => r.is_unlocked) ?? []).length} label="bisa diunduh .DOCX" icon={<Users className="w-5 h-5" />} color="success" />
        <StatCard title="Sisa Kredit" value={credits} label="untuk generate baru" icon={<RefreshCw className="w-5 h-5" />} color="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Beli Kredit</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted mb-4">
              Setiap generate laporan full membutuhkan 1 kredit. Harga:{" "}
              <span className="font-semibold text-navy">{formatRupiah(SITE_CONFIG.reportPrice)}</span>
              per laporan (termasuk gambar & export .DOCX).
            </p>
            <Button className="w-full" onClick={() => { window.location.href = "/dashboard/create"; }}>
              Buat Laporan Baru
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Laporan Terbaru</CardTitle>
          </CardHeader>
          <CardContent>
            {(reports?.length ?? 0) === 0 ? (
              <p className="text-sm text-muted text-center py-6">Belum ada laporan. Buat laporan pertama Anda.</p>
            ) : (
              <div className="space-y-3">
                {(reports?.slice(0, 5) ?? []).map((r) => (
                  <div key={r.id} className="flex items-center justify-between p-3 rounded-xl border border-line hover:bg-navy/5 transition cursor-pointer" onClick={() => { window.location.href = `/dashboard/reports/${r.id}`; }}>
                    <div>
                      <div className="text-sm font-medium text-ink">{r.title}</div>
                      <div className="text-xs text-muted">{new Date(r.created_at).toLocaleDateString("id-ID")}</div>
                    </div>
                    <span className={`text-xs font-semibold rounded-full px-2 py-1 ${r.is_unlocked ? "bg-success/50 text-success" : "bg-warning/50 text-warning"}`}>
                      {r.is_unlocked ? "Unlock" : "Terkunci"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  label,
  icon,
  color,
}: {
  title: string;
  value: number | string;
  label: string;
  icon: React.ReactNode;
  color: string;
}) {
  const colorMap: Record<string, string> = {
    navy: "bg-navy/10 text-navy",
    ink: "bg-ink/5 text-ink",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
  };
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted">{title}</p>
          <p className="text-2xl font-bold text-ink">{value}</p>
          <p className="text-xs text-muted">{label}</p>
        </div>
        <div className="w-9 h-9 rounded-xl flex items-center justify-center {colorMap[color] || colorMap.navy}">
          {icon}
        </div>
      </div>
    </Card>
  );
}
