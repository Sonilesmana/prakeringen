/**
 * PrakerinGen — /api/ai/generate-full
 * Validasi kredit (paywall), generate naskah lengkap Bab I–IV via Gemini
 * (gemini-2.5-flash, structured JSON), generate gambar/diagram teknis
 * (Imagen 3 dengan fallback SVG), simpan ke tabel reports, kurangi kredit.
 */

import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createServiceSupabaseClient } from "@/lib/supabase/service";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const textModel = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

function countWords(text: string): number {
  return text.split(/\s+/).filter((t) => t.length > 0).length;
}

/* Fallback: generate SVG diagram teknis berdasarkan jurusan & topik */
function buildSvgDiagram(jurusan: string, topik: string): string {
  const lower = (jurusan + " " + topik).toLowerCase();
  let title = "Diagram Alur Kerja";
  let boxes: { x: number; y: number; label: string }[] = [];
  if (lower.includes("rekayasa") || lower.includes("perangkat lunak") || lower.includes("pengembangan")) {
    title = "Diagram Alur Pengembangan Perangkat Lunak";
    boxes = [
      { x: 60, y: 60, label: "Analisis Kebutuhan" },
      { x: 260, y: 60, label: "Desain Sistem" },
      { x: 460, y: 60, label: "Implementasi / Coding" },
      { x: 260, y: 160, label: "Pengujian (Testing)" },
      { x: 260, y: 260, label: "Deployment & Pemeliharaan" },
    ];
  } else if (lower.includes("jaringan") || lower.includes("tkj") || lower.includes("komputer")) {
    title = "Topologi Jaringan Komputer";
    boxes = [
      { x: 60, y: 60, label: "Internet / ISP" },
      { x: 260, y: 60, label: "Router Gateway" },
      { x: 460, y: 60, label: "Switch Utama" },
      { x: 120, y: 160, label: "Server" },
      { x: 260, y: 160, label: "Workstation" },
      { x: 400, y: 160, label: "Printer" },
    ];
  } else if (lower.includes("otomatisasi") || lower.includes("listrik") || lower.includes("tkr")) {
    title = "Diagram Alur Kontrol Otomatisasi";
    boxes = [
      { x: 60, y: 60, label: "Sensor Input" },
      { x: 260, y: 60, label: "PLC / Kontroler" },
      { x: 460, y: 60, label: "Aktor / Output" },
      { x: 260, y: 160, label: "HMI Panel" },
      { x: 260, y: 260, label: "Sistem Pengendalian" },
    ];
  } else if (lower.includes("akuntansi") || lower.includes("perkantoran")) {
    title = "Alur Proses Keuangan & Administrasi";
    boxes = [
      { x: 60, y: 60, label: "Transaksi Masuk" },
      { x: 260, y: 60, label: "Pencatatan Jurnal" },
      { x: 460, y: 60, label: "Buku Besar" },
      { x: 260, y: 160, label: "Laporan Keuangan" },
      { x: 260, y: 260, label: "Audit & Verifikasi" },
    ];
  } else if (lower.includes("mesin") || lower.includes("otomotif") || lower.includes("tpm")) {
    title = "Diagram Alur Pekerjaan Bengkel / Mesin";
    boxes = [
      { x: 60, y: 60, label: "Kendaraan Masuk" },
      { x: 260, y: 60, label: "Pemeriksaan Awal" },
      { x: 460, y: 60, label: "Perbaikan / Perawatan" },
      { x: 260, y: 160, label: "Pengujian Keluar" },
      { x: 260, y: 260, label: "Serah Terima" },
    ];
  } else {
    title = "Diagram Alur Kerja Prakerin";
    boxes = [
      { x: 60, y: 60, label: "Mulai / Orientasi" },
      { x: 260, y: 60, label: "Pelaksanaan Tugas" },
      { x: 460, y: 60, label: "Monitoring & Evaluasi" },
      { x: 260, y: 160, label: "Laporan Hasil" },
      { x: 260, y: 260, label: "Selesai" },
    ];
  }

  const arrows = boxes.map((b, i) => {
    const next = boxes[(i + 1) % boxes.length];
    return `<line x1="${b.x + 70}" y1="${b.y + 20}" x2="${next.x}" y2="${next.y + 20}" stroke="#123C70" stroke-width="2" marker-end="url(#arrowhead)" />`;
  }).join("");

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="600" height="340" viewBox="0 0 600 340">
  <defs>
    <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
      <polygon points="0 0, 10 3.5, 0 7" fill="#123C70" />
    </marker>
    <style>
      .box { fill: #E4ECF6; stroke: #123C70; stroke-width: 2; rx: 6; ry: 6; }
      .label { font-family: Arial, sans-serif; font-size: 13px; fill: #123C70; font-weight: bold; text-anchor: middle; }
      .title { font-family: Arial, sans-serif; font-size: 18px; fill: #123C70; font-weight: bold; text-anchor: middle; }
    </style>
  </defs>
  <rect width="600" height="340" fill="#FFFFFF" />
  <text x="300" y="30" class="title">${escapeXml(title)}</text>
  ${boxes.map((b) => `<rect x="${b.x}" y="${b.y}" width="140" height="50" class="box" /><text x="${b.x + 70}" y="${b.y + 30}" class="label">${escapeXml(b.label)}</text>`).join("")}
  ${arrows}
  <text x="300" y="325" class="label" style="opacity:0.6">PrakerinGen — Ilustrasi Teknis Otomatis</text>
</svg>
`.trim();
}

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

/* Upload SVG atau buffer ke Supabase Storage, kembalikan public URL */
async function uploadImageToStorage(
  service: ReturnType<typeof createServiceSupabaseClient>,
  fileName: string,
  data: Buffer | string,
  contentType: string
): Promise<string> {
  const bucket = service.storage.from("report-images");
  const { error } = await bucket.upload(fileName, data as any, {
    contentType,
    upsert: false,
  });
  if (error) throw error;
  const { data: pub } = bucket.getPublicUrl(fileName);
  return pub.publicUrl;
}

/* ------------------------------------------------------------------ */
/* Route handler                                                      */
/* ------------------------------------------------------------------ */

export async function POST(req: Request) {
  // Dipakai untuk mengembalikan kredit bila generate gagal di tengah jalan.
  let refundUserId: string | null = null;

  try {
    const supabase = createServerSupabaseClient();
    const service = createServiceSupabaseClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const userId = session.user.id;

    const body = await req.json();
    const { student_data, images, generate_teknis } = body;

    if (!student_data || !student_data.judul_laporan) {
      return NextResponse.json(
        { error: "Data siswa dan judul laporan diperlukan" },
        { status: 400 }
      );
    }

    /* ---------- Validasi kredit (paywall) ---------- */
    const { data: profile } = await service
      .from("profiles")
      .select("id, credits")
      .eq("id", userId)
      .single();

    if (!profile || (profile.credits ?? 0) < 1) {
      return NextResponse.json(
        { error: "Kredit tidak mencukupi. Silakan pembayaran terlebih dahulu.", code: 402 },
        { status: 402 }
      );
    }

    /* ---------- Kurangi kredit secara atomic ---------- */
    refundUserId = userId;

    const { data: deducted, error: decErr } = await service
      .from("profiles")
      .update({ credits: (profile.credits ?? 0) - 1 })
      .eq("id", userId)
      .gte("credits", 1)
      .select("credits");

    if (decErr) throw decErr;
    if (!deducted || deducted.length === 0) {
      refundUserId = null;
      return NextResponse.json(
        {
          error: "Kredit tidak mencukupi. Silakan lakukan pembayaran terlebih dahulu.",
          code: 402,
        },
        { status: 402 }
      );
    }
    const creditsAfter = deducted[0].credits as number;

    /* ---------- Generate naskah lengkap via Gemini ---------- */
    const prompt = `
Anda adalah penulis laporan Praktik Kerja Industri (PKL) SMK profesional di Indonesia.
Tuliskan laporan Prakerin LENGKAP dalam bahasa Indonesia baku (PUEBI), gaya formal akademis,
minimal 2.500–3.500 kata total, mencakup Bab I–IV.

DATA SISWA & PERUSAHAAN:
${JSON.stringify(student_data, null, 2)}

Opsi ilustrasi teknis: ${generate_teknis ? "Ya" : "Tidak"}
Jurusan: ${student_data.jurusan} / ${student_data.kompetensi_keahlian}
Topik utama: ${student_data.judul_laporan}

Buat output JSON (HANYA JSON, tanpa teks di luar JSON) dengan struktur tepat:
{
  "title": "Judul laporan yang polished",
  "kata_pengantar": "Kata pengantar (min 150 kata).",
  "daftar_isi": "Daftar isi lengkap.",
  "bab_i": "Bab I Pendahuluan: Latar Belakang, Tujuan Prakerin, Manfaat Prakerin, Waktu & Tempat Pelaksanaan. (min 600 kata)",
  "bab_ii": "Bab II Gambaran Umum Perusahaan: Sejarah Singkat, Visi & Misi, Bidang Usaha, Struktur Organisasi. (min 600 kata)",
  "bab_iii": "Bab III Pembahasan & Pelaksanaan Prakerin: Landasan Teori, Alat & Bahan, Langkah Kerja/Implementasi sesuai jurusan, analisis teknis. (min 800 kata)",
  "bab_iv": "Bab IV Penutup: Kesimpulan dan Saran. (min 400 kata)"
}
Pastikan total kata minimal 2.500. Gunakan bahasa Indonesia formal, terstruktur, dan akademis.
`.trim();

    const result = await textModel.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.7,
        topP: 0.9,
        topK: 40,
        maxOutputTokens: 8192,
      },
    });

    const rawText = result.response.text();
    let parsed: any = {};
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = {
        title: student_data.judul_laporan,
        kata_pengantar: "Kata pengantar...",
        daftar_isi: "Daftar isi...",
        bab_i: rawText,
        bab_ii: "",
        bab_iii: "",
        bab_iv: "",
      };
    }

    const totalWords =
      countWords(parsed.kata_pengantar || "") +
      countWords(parsed.bab_i || "") +
      countWords(parsed.bab_ii || "") +
      countWords(parsed.bab_iii || "") +
      countWords(parsed.bab_iv || "");

    /* ---------- Generate gambar / diagram teknis ---------- */
    const reportImages: any[] = [];
    const now = Date.now();

    // Foto dokumentasi user (sudah ada URL dari upload client)
    if (Array.isArray(images)) {
      for (const img of images) {
        reportImages.push({
          url: img.url,
          caption: img.caption || "Dokumentasi kegiatan PKL",
          section: img.section || "foto",
        });
      }
    }

    // Ilustrasi teknis
    if (generate_teknis) {
      let diagramUrl: string | null = null;
      try {
        // Coba Imagen 3 (tipe generateImages belum tersedia dalam definisi SDK,
        // jadi dipanggil lewat any; gagal akan fallback ke SVG di bawah)
        const imagenModel: any = genAI.getGenerativeModel({
          model: "imagen-3.0-generate-002",
        });
        const imgResult = await imagenModel.generateImages({
          prompt: `Technical work process diagram for ${student_data.jurusan}, ${student_data.kompetensi_keahlian}, clean professional technical illustration, white background, vector style`,
          numberOfImages: 1,
          aspectRatio: "16:9",
          safetySetting: "block_only_high",
          personGeneration: "dont_allow",
        });
        const generatedImages = imgResult.response.generatedImages || [];
        if (generatedImages.length > 0) {
          const image = generatedImages[0];
          // image.image bisa berupa bytes atau bentuk lain tergantung versi SDK
          const imgBytes = image.image?.bytes ?? null;
          if (imgBytes) {
            const buffer = Buffer.from(imgBytes, "base64");
            diagramUrl = await uploadImageToStorage(
              service,
              `diagram-${now}.png`,
              buffer,
              "image/png"
            );
          }
        }
      } catch {
        // Fallback ke SVG
        try {
          const svg = buildSvgDiagram(
            student_data.jurusan,
            student_data.judul_laporan
          );
          diagramUrl = await uploadImageToStorage(
            service,
            `diagram-${now}.svg`,
            svg,
            "image/svg+xml"
          );
        } catch (svgErr) {
          console.error("[generate-full] SVG fallback error:", svgErr);
        }
      }

      if (diagramUrl) {
        reportImages.push({
          url: diagramUrl,
          caption: `Diagram teknis: ${student_data.judul_laporan}`,
          section: "teknis",
        });
      }
    }

    /* ---------- Simpan ke tabel reports ---------- */
    const { data: inserted, error: insertErr } = await service
      .from("reports")
      .insert([
        {
          user_id: userId,
          title: parsed.title || student_data.judul_laporan,
          student_data,
          generated_content: {
            kata_pengantar: parsed.kata_pengantar,
            daftar_isi: parsed.daftar_isi,
            bab_i: parsed.bab_i,
            bab_ii: parsed.bab_ii,
            bab_iii: parsed.bab_iii,
            bab_iv: parsed.bab_iv,
          },
          images: reportImages,
          is_unlocked: true,
        },
      ])
      .select()
      .single();

    if (insertErr) throw insertErr;

    return NextResponse.json({
      ok: true,
      report: {
        id: inserted.id,
        title: inserted.title,
        is_unlocked: inserted.is_unlocked,
        created_at: inserted.created_at,
      },
      generated_content: inserted.generated_content,
      images: inserted.images,
      total_words: totalWords,
      credits_remaining: creditsAfter,
    });
  } catch (err: any) {
    console.error("[ai/generate-full]", err);

    // Generate gagal → kembalikan kredit agar siswa tidak dirugikan.
    if (refundUserId) {
      try {
        const service = createServiceSupabaseClient();
        const { data: current } = await service
          .from("profiles")
          .select("credits")
          .eq("id", refundUserId)
          .single();
        await service
          .from("profiles")
          .update({ credits: (current?.credits ?? 0) + 1 })
          .eq("id", refundUserId);
      } catch (refundErr) {
        console.error("[ai/generate-full] refund gagal:", refundErr);
      }
    }

    return NextResponse.json(
      { error: err.message || "Gagal generate laporan full" },
      { status: 500 }
    );
  }
}
