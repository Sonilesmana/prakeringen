"use client";

export const dynamic = "force-dynamic";

import { useState, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  Image as ImageIcon,
  FileText,
  Check,
  ChevronRight,
  ChevronLeft,
  ImageMinus,
  ImagePlus,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatRupiah } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/site-config";
import { PayButton } from "@/components/payment/PayButton";

const supabase = createClient();

type Step = 1 | 2 | 3 | 4;

interface FormData {
  // Step 1
  nama: string;
  nis: string;
  jurusan: string;
  kompetensi_keahlian: string;
  nama_sekolah: string;
  kepala_sekolah: string;
  pembimbing_sekolah: string;
  // Step 2
  nama_perusahaan: string;
  bidang_usaha: string;
  alamat_perusahaan: string;
  nama_pimpinan: string;
  pembimbing_industri: string;
  periode_mulai: string;
  periode_selesai: string;
  // Step 3
  judul_laporan: string;
  uraian_pekerjaan: string;
  // Step 4
  generate_teknis: boolean;
}

interface UploadedImage {
  url: string;
  caption: string;
  section: string;
}

const initialForm: FormData = {
  nama: "", nis: "", jurusan: "", kompetensi_keahlian: "",
  nama_sekolah: "", kepala_sekolah: "", pembimbing_sekolah: "",
  nama_perusahaan: "", bidang_usaha: "", alamat_perusahaan: "",
  nama_pimpinan: "", pembimbing_industri: "", periode_mulai: "", periode_selesai: "",
  judul_laporan: "", uraian_pekerjaan: "", generate_teknis: false,
};

export default function CreatePage() {
  const [step, setStep] = useState<Step>(1);
  const [form, setForm] = useState<FormData>(initialForm);
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<any>(null);
  const [studentData, setStudentData] = useState<any>(null);
  const [showPreview, setShowPreview] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const goNext = () => setStep((s) => (s === 4 ? 4 : (s + 1) as Step));
  const goPrev = () => setStep((s) => (s === 1 ? 1 : (s - 1) as Step));

  const handleChange = (key: string, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  /* ---------- Image upload (canvas 4:3 resize) ---------- */
  const resizeTo43 = useCallback((file: File): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const targetRatio = 4 / 3;
        const srcRatio = img.width / img.height;
        let drawW = img.width;
        let drawH = img.height;
        let offsetX = 0;
        let offsetY = 0;
        if (srcRatio > targetRatio) {
          drawH = img.height;
          drawW = img.height * targetRatio;
          offsetX = (img.width - drawW) / 2;
        } else {
          drawW = img.width;
          drawH = img.width / targetRatio;
          offsetY = (img.height - drawH) / 2;
        }
        const maxW = 1200;
        if (drawW > maxW) {
          const scale = maxW / drawW;
          drawW *= scale;
          drawH *= scale;
          offsetX *= scale;
          offsetY *= scale;
        }
        canvas.width = drawW;
        canvas.height = drawH;
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas tidak didukung"));
        ctx.drawImage(img, offsetX, offsetY, drawW, drawH, 0, 0, drawW, drawH);
        URL.revokeObjectURL(url);
        canvas.toBlob(
          (blob) => (blob ? resolve(blob) : reject(new Error("Gagal resize"))),
          "image/jpeg",
          0.85
        );
      };
      img.onerror = () => reject(new Error("Gagal memuat gambar"));
      img.src = url;
    });
  }, []);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    if (images.length + files.length > 6) {
      setError("Maksimal 6 foto dokumentasi.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const newImages: UploadedImage[] = [];
      for (const file of files) {
        if (!file.type.startsWith("image/")) continue;
        const blob = await resizeTo43(file);
        const fileName = `report-images/${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`;
        const { error: upErr, data } = await supabase.storage
          .from("report-images")
          .upload(fileName, blob, { contentType: "image/jpeg", upsert: false });
        if (upErr) throw upErr;
        const { data: pub } = supabase.storage
          .from("report-images")
          .getPublicUrl(fileName);
        newImages.push({
          url: pub.publicUrl,
          caption: "",
          section: "foto",
        });
      }
      setImages((prev) => [...prev, ...newImages]);
      e.target.value = "";
    } catch (err: any) {
      setError(err.message || "Gagal mengunggah foto.");
    } finally {
      setLoading(false);
    }
  };

  const removeImage = (idx: number) =>
    setImages((prev) => prev.filter((_, i) => i !== idx));

  const setCaption = (idx: number, value: string) =>
    setImages((prev) =>
      prev.map((img, i) => (i === idx ? { ...img, caption: value } : img))
    );

  /* ---------- Submit to preview API ---------- */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const uraian = form.uraian_pekerjaan
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);
      const daftarKegiatan = images
        .filter((img) => img.section === "foto")
        .map((img) => ({ tanggal: new Date().toISOString().slice(0, 10), kegiatan: img.caption || "Kegiatan PKL" }));

      const student_data = {
        nama: form.nama,
        nis: form.nis,
        jurusan: form.jurusan,
        kompetensi_keahlian: form.kompetensi_keahlian,
        nama_sekolah: form.nama_sekolah,
        kepala_sekolah: form.kepala_sekolah,
        pembimbing_sekolah: form.pembimbing_sekolah,
        nama_perusahaan: form.nama_perusahaan,
        bidang_usaha: form.bidang_usaha,
        alamat_perusahaan: form.alamat_perusahaan,
        nama_pimpinan: form.nama_pimpinan,
        pembimbing_industri: form.pembimbing_industri,
        periode_mulai: form.periode_mulai,
        periode_selesai: form.periode_selesai,
        judul_laporan: form.judul_laporan,
        uraian_pekerjaan: uraian,
        daftar_kegiatan: daftarKegiatan,
      };

      const res = await fetch("/api/ai/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_data,
          images,
          generate_teknis: form.generate_teknis,
        }),
      });

      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Gagal membuat preview");

      setStudentData(studentData);
      setPreview(json);
      setShowPreview(true);
      setStep(4);
    } catch (err: any) {
      setError(err.message || "Gagal membuat preview.");
    } finally {
      setLoading(false);
    }
  };

  /* ---------- Step 1: Identitas ---------- */
  if (step === 1 && !showPreview) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-ink">Langkah 1 / 4</h1>
          <Badge>Identitas Siswa &amp; Sekolah</Badge>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Identitas Penyusun</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nama">Nama Lengkap</Label>
                <Input id="nama" placeholder="Nama lengkap" value={form.nama} onChange={(e) => handleChange("nama", e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nis">NIS</Label>
                <Input id="nis" placeholder="Nomor Induk Siswa" value={form.nis} onChange={(e) => handleChange("nis", e.target.value)} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="jurusan">Jurusan</Label>
              <Input id="jurusan" placeholder="Contoh: Rekayasa Perangkat Lunak" value={form.jurusan} onChange={(e) => handleChange("jurusan", e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="kompetensi_keahlian">Kompetensi Keahlian</Label>
              <Input id="kompetensi_keahlian" placeholder="Contoh: Pengembangan Perangkat Lunak dan Gim" value={form.kompetensi_keahlian} onChange={(e) => handleChange("kompetensi_keahlian", e.target.value)} required />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nama_sekolah">Nama Sekolah</Label>
                <Input id="nama_sekolah" placeholder="Nama SMK" value={form.nama_sekolah} onChange={(e) => handleChange("nama_sekolah", e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="kepala_sekolah">Kepala Sekolah</Label>
                <Input id="kepala_sekolah" placeholder="Nama Kepala Sekolah" value={form.kepala_sekolah} onChange={(e) => handleChange("kepala_sekolah", e.target.value)} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="pembimbing_sekolah">Pembimbing Sekolah</Label>
              <Input id="pembimbing_sekolah" placeholder="Nama pembimbing dari sekolah" value={form.pembimbing_sekolah} onChange={(e) => handleChange("pembimbing_sekolah", e.target.value)} required />
            </div>
          </CardContent>
          <CardFooter className="flex justify-end gap-3">
            <Button variant="outline" onClick={goPrev} disabled>Sebelumnya</Button>
            <Button onClick={goNext}>Selanjutnya <ChevronRight className="ml-2 w-4 h-4" /></Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  /* ---------- Step 2: Perusahaan ---------- */
  if (step === 2 && !showPreview) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-ink">Langkah 2 / 4</h1>
          <Badge>Data Perusahaan (DU/DI)</Badge>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Data Tempat Prakerin</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nama_perusahaan">Nama Instansi / Perusahaan</Label>
                <Input id="nama_perusahaan" placeholder="Nama perusahaan" value={form.nama_perusahaan} onChange={(e) => handleChange("nama_perusahaan", e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="bidang_usaha">Bidang Usaha</Label>
                <Input id="bidang_usaha" placeholder="Contoh: Teknologi Informasi" value={form.bidang_usaha} onChange={(e) => handleChange("bidang_usaha", e.target.value)} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="alamat_perusahaan">Alamat Perusahaan</Label>
              <Input id="alamat_perusahaan" placeholder="Alamat lengkap" value={form.alamat_perusahaan} onChange={(e) => handleChange("alamat_perusahaan", e.target.value)} required />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="nama_pimpinan">Nama Pimpinan</Label>
                <Input id="nama_pimpinan" placeholder="Nama pimpinan" value={form.nama_pimpinan} onChange={(e) => handleChange("nama_pimpinan", e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="pembimbing_industri">Pembimbing Lapangan</Label>
                <Input id="pembimbing_industri" placeholder="Nama pembimbing di industri" value={form.pembimbing_industri} onChange={(e) => handleChange("pembimbing_industri", e.target.value)} required />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="periode_mulai">Tanggal Mulai</Label>
                <Input id="periode_mulai" type="date" value={form.periode_mulai} onChange={(e) => handleChange("periode_mulai", e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="periode_selesai">Tanggal Selesai</Label>
                <Input id="periode_selesai" type="date" value={form.periode_selesai} onChange={(e) => handleChange("periode_selesai", e.target.value)} required />
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between gap-3">
            <Button variant="outline" onClick={goPrev}>
              <ChevronLeft className="mr-2 w-4 h-4" /> Sebelumnya
            </Button>
            <Button onClick={goNext}>Selanjutnya <ChevronRight className="ml-2 w-4 h-4" /></Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  /* ---------- Step 3: Jurnal & Topik ---------- */
  if (step === 3 && !showPreview) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-ink">Langkah 3 / 4</h1>
          <Badge>Jurnal &amp; Topik Utama</Badge>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Judul & Uraian Pekerjaan</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="judul_laporan">Judul Laporan</Label>
              <Input id="judul_laporan" placeholder="Contoh: Laporan Prakerin Pengembangan Aplikasi Absensi Digital" value={form.judul_laporan} onChange={(e) => handleChange("judul_laporan", e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="uraian_pekerjaan">Uraian Pekerjaan Utama (poin-poin singkat)</Label>
              <p className="text-xs text-muted">Isi poin-poin pekerjaan yang dilakukan selama PKL. AI akan mengembangkannya menjadi paragraf akademis.</p>
              <Textarea id="uraian_pekerjaan" placeholder="Contoh:\n- Mengumpulkan kebutuhan sistem\n- Merancang antarmuka pengguna\n- Mengembangkan modul absensi\n- Melakukan pengujian sistem" value={form.uraian_pekerjaan} onChange={(e) => handleChange("uraian_pekerjaan", e.target.value)} rows={6} required />
            </div>
          </CardContent>
          <CardFooter className="flex justify-between gap-3">
            <Button variant="outline" onClick={goPrev}>
              <ChevronLeft className="mr-2 w-4 h-4" /> Sebelumnya
            </Button>
            <Button onClick={goNext}>Selanjutnya <ChevronRight className="ml-2 w-4 h-4" /></Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  /* ---------- Step 4: Foto & Opsi AI ---------- */
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {showPreview && preview ? (
        <PreviewBlock
          preview={preview}
          images={images}
          studentData={studentData}
          generateTeknis={form.generate_teknis}
        />
      ) : (
        <>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-ink">Langkah 4 / 4</h1>
            <Badge>Foto Dokumentasi &amp; Ilustrasi AI</Badge>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Upload Foto Dokumentasi PKL</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed border-line rounded-xl p-8 text-center hover:bg-navy/5 transition cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                <ImagePlus className="mx-auto w-10 h-10 text-muted mb-3" />
                <p className="text-sm font-medium text-ink">Pilih 2–6 foto kegiatan PKL</p>
                <p className="text-xs text-muted">Akan di-resize otomatis ke rasio 4:3</p>
                <input ref={fileInputRef} type="file" accept="image/*" multiple onChange={handleFiles} className="sr-only" disabled={loading} />
              </div>
              {loading && <div className="flex items-center gap-2 text-sm text-muted"><Loader2 className="w-4 h-4" /> Mengunggah...</div>}
              {error && <div className="text-sm text-danger">{error}</div>}

              <div className="space-y-2">
                {images.map((img, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 rounded-xl border border-line bg-surface/50">
                    <img src={img.url} alt="dokumentasi" className="w-16 h-16 rounded-lg object-cover border border-line" />
                    <div className="flex-1">
                      <div className="text-xs font-medium text-ink">Foto {idx + 1}</div>
                      <Input placeholder="Caption foto..." value={img.caption} onChange={(e) => setCaption(idx, e.target.value)} className="h-8 text-xs p-1" />
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => removeImage(idx)} className="text-danger">
                      <ImageMinus className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
                {images.length === 0 && (
                  <p className="text-xs text-muted text-center py-4">Belum ada foto yang diunggah.</p>
                )}
                <p className="text-xs text-muted">{images.length} / 6 foto</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Opsi Ilustrasi AI</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-3">
                <input
                  id="generate_teknis"
                  type="checkbox"
                  checked={form.generate_teknis}
                  onChange={(e) => handleChange("generate_teknis", e.target.checked)}
                  className="rounded border-input text-navy bg-surface focus:ring-navy"
                />
                <Label htmlFor="generate_teknis" className="cursor-pointer">
                  Generate Ilustrasi / Diagram Teknis Otomatis
                </Label>
              </div>
              <p className="text-xs text-muted">
                AI akan membuat diagram alur kerja, topologi, atau skema proses sesuai jurusan Anda.
              </p>
            </CardContent>
          </Card>

          {(images.length < 2) && (
            <div className="rounded-xl border border-dashed bg-warning/50 p-4 text-warning text-sm">
              Silakan unggah minimal 2 foto dokumentasi sebelum melanjutkan.
            </div>
          )}

          <CardFooter className="flex justify-between gap-3">
            <Button variant="outline" onClick={goPrev}>
              <ChevronLeft className="mr-2 w-4 h-4" /> Sebelumnya
            </Button>
            <Button onClick={handleSubmit} disabled={loading || images.length < 2}>
              {loading ? "Memproses..." : (
                <>
                  Buat Preview Laporan{" "}
                  <Sparkles className="ml-2 w-4 h-4" />
                </>
              )}
            </Button>
          </CardFooter>
        </>
      )}
    </div>
  );
}

function PreviewBlock({
  preview,
  images,
  studentData,
  generateTeknis,
}: {
  preview: any;
  images: UploadedImage[];
  studentData: any;
  generateTeknis: boolean;
}) {
  const router = useRouter();
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  /* Dipanggil setelah pembayaran terverifikasi: generate naskah lengkap. */
  const handleGenerate = async () => {
    setError("");
    setGenerating(true);
    try {
      const res = await fetch("/api/ai/generate-full", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_data: studentData,
          images,
          generate_teknis: generateTeknis,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal generate laporan lengkap.");
      }
      router.push(`/dashboard/reports/${json.report.id}`);
    } catch (err: any) {
      setError(err?.message || "Gagal generate laporan lengkap.");
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-ink">Pratinjau Laporan</h1>
        <Badge>Bab I Tersedia</Badge>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{preview.title}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">Cover &amp; Kata Pengantar</span>
              <span className="text-xs font-semibold text-navy">Tersedia</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">Daftar Isi</span>
              <span className="text-xs font-semibold text-navy">Tersedia</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted">Bab I (2 paragraf awal)</span>
              <span className="text-xs font-semibold text-navy">Tersedia</span>
            </div>
            <div className="flex items-center justify-between text-sm text-danger">
              <span className="text-muted">Bab II, III, IV + Gambar</span>
              <span className="text-xs font-semibold">Terkunci</span>
            </div>
          </div>
          <div className="bg-navy/5 rounded-xl p-4 border border-navy/10 text-sm text-navy/80 whitespace-pre-wrap">
            {preview.bab_i_preview || "Pratinjau Bab I..."}
          </div>
        </CardContent>
      </Card>

      <div className="rounded-xl border-2 border-dashed border-navy bg-navy/5 p-8 text-center">
        <AlertCircle className="mx-auto w-10 h-10 text-navy mb-3" />
        <h3 className="text-lg font-bold text-navy mb-2">
          {generating
            ? "Sedang menyusun laporan lengkap…"
            : "Buka laporan lengkap Anda"}
        </h3>
        {generating ? (
          <div className="max-w-md mx-auto space-y-3">
            <p className="text-sm text-muted">
              AI sedang menulis Bab I–IV (2.500–3.500 kata), menyusun daftar isi,
              dan menyiapkan ilustrasi. Proses ini biasanya 30–90 detik — mohon
              jangan tutup halaman ini.
            </p>
            <div className="flex items-center justify-center gap-2 text-sm font-medium text-navy">
              <Loader2 className="w-4 h-4 animate-spin" /> Memproses…
            </div>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted mb-6 max-w-md mx-auto">
              Setelah pembayaran terverifikasi, Bab II–IV, ilustrasi teknis, dan
              export Word (.DOCX) langsung terbuka. Bayar sekali, unduh sepuasnya.
            </p>
            <div className="flex justify-center">
              <PayButton
                onPaid={handleGenerate}
                label={`Bayar ${formatRupiah(SITE_CONFIG.reportPrice)} & Generate Laporan`}
                className="w-full md:w-auto bg-navy px-8 py-3 text-sm font-semibold text-white hover:bg-navy/90 transition"
              />
            </div>
            <p className="mt-4 text-xs text-muted">
              Pembayaran diproses aman oleh Midtrans (QRIS, transfer bank,
              e-wallet, kartu).
            </p>
          </>
        )}
        {error && (
          <p className="mt-4 text-sm font-medium text-danger">{error}</p>
        )}
      </div>
    </div>
  );
}

