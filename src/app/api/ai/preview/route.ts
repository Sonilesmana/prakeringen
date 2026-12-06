/**
 * PrakerinGen — /api/ai/preview
 * Hasilkan preview hemat token (Cover, Kata Pengantar, Daftar Isi, 2 paragraf awal Bab I)
 * menggunakan Gemini gemini-2.5-flash dengan structured JSON output.
 */

import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const supabase = createServerSupabaseClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { student_data, images, generate_teknis } = body;

    if (!student_data || !student_data.judul_laporan) {
      return NextResponse.json(
        { error: "Judul laporan diperlukan" },
        { status: 400 }
      );
    }

    const prompt = `
Anda adalah penulis laporan Praktik Kerja Industri (PKL) SMK profesional di Indonesia.
Buat PRATINJAU (ringkas, hemat token) laporan Prakerin dalam bahasa Indonesia baku (PUEBI), gaya formal akademis.

DATA SISWA & PERUSAHAAN:
${JSON.stringify(student_data, null, 2)}

OPSI:
- Generate ilustrasi diagram teknis: ${generate_teknis ? "Ya" : "Tidak"}
- Jumlah foto dokumentasi unggahan user: ${Array.isArray(images) ? images.length : 0}

Buat output JSON (HANYA JSON, tanpa teks di luar JSON) dengan struktur tepat:
{
  "title": "Judul laporan yang polished",
  "kata_pengantar": "Satu paragraf kata pengantar singkat (3-5 kalimat).",
  "daftar_isi": "Daftar isi singkat yang mencantumkan Kata Pengantar, Bab I-IV, dan Lampiran Dokumentasi.",
  "bab_i_preview": "Dua paragraf awal Bab I Pendahuluan (Latar Belakang + Tujuan Prakerin), masing-masing 4-6 kalimat, formal dan akademis."
}
`.trim();

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.7,
        topP: 0.9,
        topK: 40,
        maxOutputTokens: 800,
      },
    });

    const text = result.response.text();
    let parsed: any = {};
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = {
        title: student_data.judul_laporan || "Laporan Prakerin",
        kata_pengantar: "Puji syukur penulis panjangkan kepada Allah SWT...",
        daftar_isi: "Kata Pengantar, Bab I Pendahuluan, Bab II Gambaran Umum Perusahaan, Bab III Pembahasan & Pelaksanaan Prakerin, Bab IV Penutup, Lampiran Dokumentasi Kegiatan.",
        bab_i_preview: text,
      };
    }

    return NextResponse.json({
      ok: true,
      title: parsed.title || student_data.judul_laporan,
      kata_pengantar: parsed.kata_pengantar,
      daftar_isi: parsed.daftar_isi,
      bab_i_preview: parsed.bab_i_preview,
      student_data,
      images,
      generate_teknis,
    });
  } catch (err: any) {
    console.error("[ai/preview]", err);
    return NextResponse.json(
      { error: err.message || "Gagal membuat preview AI" },
      { status: 500 }
    );
  }
}
