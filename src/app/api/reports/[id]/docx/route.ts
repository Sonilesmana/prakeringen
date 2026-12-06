/**
 * PrakerinGen — /api/reports/[id]/docx
 * Menghasilkan file .DOCX dari laporan milik user yang sudah terbuka.
 */

import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createServiceSupabaseClient } from "@/lib/supabase/service";
import { generateDocxBuffer } from "@/lib/docx-generator";
import type { Report } from "@/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createServerSupabaseClient();
    const service = createServiceSupabaseClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: report } = await service
      .from("reports")
      .select("*")
      .eq("id", params.id)
      .eq("user_id", session.user.id)
      .single();

    if (!report) {
      return NextResponse.json({ error: "Laporan tidak ditemukan" }, { status: 404 });
    }

    if (!report.is_unlocked) {
      return NextResponse.json({ error: "Laporan masih terkunci" }, { status: 402 });
    }

    const buffer = await generateDocxBuffer(report as Report);
    const bytes = new Uint8Array(buffer);

    const nama = String((report.student_data as any)?.nama ?? "Siswa");
    const safeName =
      nama.replace(/[^a-zA-Z0-9-_]+/g, "-").replace(/-+/g, "-") || "Siswa";

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="Laporan-Prakerin-${safeName}.docx"`,
        "Content-Length": String(bytes.length),
      },
    });
  } catch (err: any) {
    console.error("[reports/docx]", err);
    return NextResponse.json(
      { error: err.message || "Gagal membuat file DOCX" },
      { status: 500 }
    );
  }
}
