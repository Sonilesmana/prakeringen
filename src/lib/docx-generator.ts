/**
 * PrakerinGen — DOCX Generator (library `docx` v8)
 * Standar penulisan laporan Prakerin/PKL SMK Indonesia:
 * - Kertas A4, margin atas 4 cm, kiri 4 cm, bawah 3 cm, kanan 3 cm
 * - Font Times New Roman 12pt, spasi 1.5, rata kanan-kiri (justified)
 * - Judul Bab 14pt Bold
 * - Struktur halaman dengan Page Break antar bagian
 */

import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  AlignmentType,
  convertMillimetersToTwip,
  Table,
  TableRow,
  TableCell,
  WidthType,
  TableLayoutType,
  PageBreak,
  ImageRun,
  BorderStyle,
  VerticalAlign,
  HeadingLevel,
} from "docx";
import type { Report, StudentData, GeneratedContent, ReportImage } from "@/types";

const FONT = "Times New Roman";
const BODY_SIZE = 24; // 12 pt (half-points)
const BAB_SIZE = 28; // 14 pt (half-points)
const LINE = 360; // 1.5 baris (twip)
const INK = "172B4D";
const NAVY = "123C70";

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

function run(
  text: string,
  opts: { size?: number; bold?: boolean; italic?: boolean; color?: string } = {}
): TextRun {
  return new TextRun({
    text,
    font: FONT,
    size: opts.size ?? BODY_SIZE,
    bold: opts.bold ?? false,
    italics: opts.italic ?? false,
    color: opts.color ?? INK,
  });
}

type Align = "left" | "center" | "right" | "both";

function para(
  children: (TextRun | ImageRun)[],
  opts: {
    align?: Align;
    spaceBefore?: number;
    spaceAfter?: number;
    indent?: number;
  } = {}
): Paragraph {
  return new Paragraph({
    alignment: (opts.align ?? "both") as Align,
    spacing: {
      before: opts.spaceBefore ?? 0,
      after: opts.spaceAfter ?? 0,
      line: LINE,
    },
    indent: { left: opts.indent ?? 0 },
    children,
  });
}

function centerPara(children: (TextRun | ImageRun)[]): Paragraph {
  return new Paragraph({
    alignment: "center",
    spacing: { before: 0, after: 0, line: LINE },
    children,
  });
}

function leftPara(children: (TextRun | ImageRun)[]): Paragraph {
  return new Paragraph({
    alignment: "left",
    spacing: { before: 0, after: 0, line: LINE },
    children,
  });
}

function pageBreakPara(): Paragraph {
  return new Paragraph({
    spacing: { before: 0, after: 0, line: LINE },
    children: [new PageBreak()],
  });
}

function heading(text: string, size: number = BAB_SIZE): Paragraph {
  return leftPara([
    new TextRun({ text, font: FONT, size, bold: true, color: NAVY }),
  ]);
}

function subHeading(text: string): Paragraph {
  return leftPara([
    new TextRun({ text, font: FONT, size: BODY_SIZE, bold: true, color: INK }),
  ]);
}

function bodyLine(text: string): Paragraph {
  return para([run(text)]);
}

function bodyLines(text: string): Paragraph[] {
  return text
    .split("\n")
    .filter((line) => line.trim().length > 0)
    .map((line) => para([run(line)]));
}

/* ------------------------------------------------------------------ */
/| Image fetch helper                                                 */
/* ------------------------------------------------------------------ */

async function fetchImageBuffer(url: string): Promise<Buffer> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Gagal muat gambar ${url}: ${res.status}`);
  }
  const type = res.headers.get("content-type") || "";
  // Word tidak dapat merender SVG; lewati agar file DOCX tidak rusak.
  if (type.includes("svg") || url.toLowerCase().endsWith(".svg")) {
    throw new Error(`Format SVG tidak didukung di DOCX: ${url}`);
  }
  if (!type.startsWith("image/")) {
    throw new Error(`Bukan berkas gambar: ${url}`);
  }
  const ab = await res.arrayBuffer();
  return Buffer.from(ab);
}

/* ------------------------------------------------------------------ */
/* Border helper                                                      */
/* ------------------------------------------------------------------ */

type BorderStyleStr = typeof BorderStyle[keyof typeof BorderStyle];

function borderLine(style: BorderStyleStr = BorderStyle.SINGLE, size: number = 4, color: string = "B0B7C3") {
  return { style, size, color } as { style: BorderStyleStr; size: number; color: string };
}

/* ------------------------------------------------------------------ */
/* Section builders                                                   */
/* ------------------------------------------------------------------ */

async function buildCover(
  student: StudentData,
  schoolLogoUrl?: string
): Promise<(Paragraph | Table)[]> {
  const children: (Paragraph | Table)[] = [];

  // Jarak atas
  children.push(para([], { spaceAfter: 400 }));

  if (schoolLogoUrl) {
    try {
      const buf = await fetchImageBuffer(schoolLogoUrl);
      children.push(
        centerPara([
          new ImageRun({ data: buf, transformation: { width: 110, height: 110 } }),
        ])
      );
      children.push(para([], { spaceAfter: 100 }));
    } catch {
      // abaikan
    }
  }

  children.push(
    centerPara([
      new TextRun({ text: student.judul_laporan || "LAPORAN PRAKERIN", size: 36, bold: true, color: NAVY }),
    ])
  );
  children.push(centerPara([new TextRun({ text: "Praktik Kerja Industri (PKL)", size: 28, bold: true, color: NAVY })]));
  children.push(centerPara([new TextRun({ text: "SMK", size: 28, bold: true, color: NAVY })]));
  children.push(para([], { spaceAfter: 200 }));

  children.push(
    centerPara([
      new TextRun({ text: "========================================", font: FONT, size: BODY_SIZE, color: NAVY }),
    ])
  );
  children.push(para([], { spaceAfter: 200 }));

  // Tabel identitas (masukkan langsung sebagai anak section, bukan di dalam paragraf)
  const identitasTable = new Table({
    layout: TableLayoutType.FIXED,
    width: { size: convertMillimetersToTwip(130), type: WidthType.DXA },
    borders: {
      top: borderLine(BorderStyle.SINGLE, 6, NAVY),
      bottom: borderLine(BorderStyle.SINGLE, 6, NAVY),
      left: borderLine(BorderStyle.SINGLE, 6, NAVY),
      right: borderLine(BorderStyle.SINGLE, 6, NAVY),
      insideHorizontal: borderLine(BorderStyle.SINGLE, 4, "B0B7C3"),
      insideVertical: borderLine(BorderStyle.SINGLE, 4, "B0B7C3"),
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: convertMillimetersToTwip(45), type: WidthType.DXA },
            shading: { fill: "E4ECF6" },
            verticalAlign: VerticalAlign.CENTER,
            children: [leftPara([new TextRun({ text: "Nama", bold: true, color: NAVY })])],
          }),
          new TableCell({ children: [leftPara([new TextRun({ text: student.nama })])] }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            width: { size: convertMillimetersToTwip(45), type: WidthType.DXA },
            shading: { fill: "E4ECF6" },
            verticalAlign: VerticalAlign.CENTER,
            children: [leftPara([new TextRun({ text: "NIS", bold: true, color: NAVY })])],
          }),
          new TableCell({ children: [leftPara([new TextRun({ text: student.nis })])] }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            width: { size: convertMillimetersToTwip(45), type: WidthType.DXA },
            shading: { fill: "E4ECF6" },
            verticalAlign: VerticalAlign.CENTER,
            children: [leftPara([new TextRun({ text: "Jurusan / Kompetensi Keahlian", bold: true, color: NAVY })])],
          }),
          new TableCell({
            children: [leftPara([new TextRun({ text: `${student.jurusan} / ${student.kompetensi_keahlian}` })])],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            width: { size: convertMillimetersToTwip(45), type: WidthType.DXA },
            shading: { fill: "E4ECF6" },
            verticalAlign: VerticalAlign.CENTER,
            children: [leftPara([new TextRun({ text: "Nama Sekolah", bold: true, color: NAVY })])],
          }),
          new TableCell({ children: [leftPara([new TextRun({ text: student.nama_sekolah })])] }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            width: { size: convertMillimetersToTwip(45), type: WidthType.DXA },
            shading: { fill: "E4ECF6" },
            verticalAlign: VerticalAlign.CENTER,
            children: [leftPara([new TextRun({ text: "Tahun Ajaran", bold: true, color: NAVY })])],
          }),
          new TableCell({ children: [leftPara([new TextRun({ text: "2025/2026" })])] }),
        ],
      }),
    ],
  });

  children.push(identitasTable); // Table placed langsung sebagai anak section
  children.push(para([], { spaceAfter: 300 }));

  children.push(
    centerPara([
      new TextRun({ text: "TAHUN AJARAN 2025/2026", size: BODY_SIZE, bold: true, color: NAVY }),
    ])
  );

  return children;
}

function buildPengesahan(student: StudentData): (Paragraph | Table)[] {
  const children: (Paragraph | Table)[] = [];

  children.push(heading("LEMBAR PENGESAHAN"));
  children.push(para([], { spaceAfter: 150 }));
  children.push(bodyLine("Laporan Praktik Kerja Industri (PKL) ini telah disetujui dan disahkan oleh:"));
  children.push(para([], { spaceAfter: 250 }));

  const ttdTable = new Table({
    layout: TableLayoutType.FIXED,
    width: { size: convertMillimetersToTwip(160), type: WidthType.DXA },
    borders: {
      top: borderLine(BorderStyle.SINGLE, 6, NAVY),
      bottom: borderLine(BorderStyle.SINGLE, 6, NAVY),
      left: borderLine(BorderStyle.SINGLE, 6, NAVY),
      right: borderLine(BorderStyle.SINGLE, 6, NAVY),
      insideHorizontal: borderLine(BorderStyle.NONE, 0, "FFFFFF"),
      insideVertical: borderLine(BorderStyle.NONE, 0, "FFFFFF"),
    },
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: convertMillimetersToTwip(80), type: WidthType.DXA },
            children: [
              para([], { spaceAfter: 140 }),
              leftPara([new TextRun({ text: "Pembimbing Industri", bold: true })]),
              leftPara([new TextRun({ text: student.pembimbing_industri || ".............................." })]),
              leftPara([new TextRun({ text: "NIP / NIPP : .............................." })]),
              leftPara([new TextRun({ text: "Tanggal : .............................." })]),
            ],
          }),
          new TableCell({
            width: { size: convertMillimetersToTwip(80), type: WidthType.DXA },
            children: [
              para([], { spaceAfter: 140 }),
              leftPara([new TextRun({ text: "Pembimbing Sekolah", bold: true })]),
              leftPara([new TextRun({ text: student.pembimbing_sekolah || ".............................." })]),
              leftPara([new TextRun({ text: "NIP : .............................." })]),
              leftPara([new TextRun({ text: "Tanggal : .............................." })]),
            ],
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            width: { size: convertMillimetersToTwip(80), type: WidthType.DXA },
            children: [
              para([], { spaceAfter: 140 }),
              leftPara([new TextRun({ text: "Ketua Program Keahlian", bold: true })]),
              leftPara([new TextRun({ text: ".............................." })]),
              leftPara([new TextRun({ text: "NIP : .............................." })]),
              leftPara([new TextRun({ text: "Tanggal : .............................." })]),
            ],
          }),
          new TableCell({
            width: { size: convertMillimetersToTwip(80), type: WidthType.DXA },
            children: [
              para([], { spaceAfter: 140 }),
              leftPara([new TextRun({ text: "Kepala Sekolah", bold: true })]),
              leftPara([new TextRun({ text: student.kepala_sekolah || ".............................." })]),
              leftPara([new TextRun({ text: "NIP : .............................." })]),
              leftPara([new TextRun({ text: "Tanggal : .............................." })]),
            ],
          }),
        ],
      }),
    ],
  });

  children.push(ttdTable);
  return children;
}

function buildPengantarDaftarIsi(generated: GeneratedContent): (Paragraph | Table)[] {
  const children: (Paragraph | Table)[] = [];

  children.push(heading("KATA PENGANTAR"));
  children.push(para([], { spaceAfter: 80 }));
  children.push(
    ...bodyLines(
      generated.kata_pengantar ||
        "Puji syukur kami panjangkan kepada Tuhan Yang Maha Esa atas berkat dan rahmat-Nya sehingga laporan Praktik Kerja Industri (PKL) ini dapat terselesaikan dengan baik."
    )
  );
  children.push(para([], { spaceAfter: 100 }));
  children.push(
    leftPara([
      new TextRun({ text: "Hormat kami,", bold: true }),
    ])
  );
  children.push(para([], { spaceAfter: 200 }));
  children.push(leftPara([new TextRun({ text: "...................................." })]));
  children.push(leftPara([new TextRun({ text: "(Nama Penyusun)" })]));

  children.push(pageBreakPara());

  children.push(heading("DAFTAR ISI"));
  children.push(para([], { spaceAfter: 80 }));

  const daftarIsi = [
    ["Kata Pengantar", "iii"],
    ["Daftar Isi", "iv"],
    ["BAB I PENDAHULUAN", "1"],
    ["BAB II GAMBARAN UMUM PERUSAHAAN", "4"],
    ["BAB III PEMBAHASAN & PELAKSANAAN PRAKERIN", "7"],
    ["BAB IV PENUTUP", "13"],
    ["Lampiran Dokumentasi Kegiatan", "15"],
  ];

  const tocTable = new Table({
    layout: TableLayoutType.FIXED,
    width: { size: convertMillimetersToTwip(160), type: WidthType.DXA },
    borders: {
      top: borderLine(BorderStyle.NONE, 0, "FFFFFF"),
      bottom: borderLine(BorderStyle.NONE, 0, "FFFFFF"),
      left: borderLine(BorderStyle.NONE, 0, "FFFFFF"),
      right: borderLine(BorderStyle.NONE, 0, "FFFFFF"),
      insideHorizontal: borderLine(BorderStyle.NONE, 0, "FFFFFF"),
      insideVertical: borderLine(BorderStyle.NONE, 0, "FFFFFF"),
    },
    rows: daftarIsi.map(([item, page]) =>
      new TableRow({
        children: [
          new TableCell({
            width: { size: convertMillimetersToTwip(120), type: WidthType.DXA },
            children: [leftPara([new TextRun({ text: item })])],
          }),
          new TableCell({
            width: { size: convertMillimetersToTwip(40), type: WidthType.DXA },
            children: [leftPara([new TextRun({ text: page })])],
          }),
        ],
      })
    ),
  });

  children.push(tocTable);
  return children;
}

function buildBabI(student: StudentData, generated: GeneratedContent): Paragraph[] {
  const children: Paragraph[] = [];

  children.push(heading("BAB I PENDAHULUAN"));
  children.push(para([], { spaceAfter: 80 }));

  const subBabs: [string, string][] = [
    ["1.1. Latar Belakang", generated.bab_i || ""],
    ["1.2. Tujuan Prakerin", ""],
    ["1.3. Manfaat Prakerin", ""],
    ["1.4. Waktu dan Tempat Pelaksanaan", ""],
  ];

  for (const [judul, isi] of subBabs) {
    children.push(subHeading(judul));
    children.push(para([], { spaceAfter: 50 }));
    if (isi && isi.trim().length > 0) {
      children.push(...bodyLines(isi));
    } else {
      children.push(
        bodyLine(
          `Kegiatan Prakerin dilaksanakan di ${student.nama_perusahaan} yang berlokasi di ${student.alamat_perusahaan} selama periode ${student.periode_mulai} hingga ${student.periode_selesai}.`
        )
      );
    }
    children.push(para([], { spaceAfter: 70 }));
  }

  return children;
}

function buildBabII(student: StudentData, generated: GeneratedContent): Paragraph[] {
  const children: Paragraph[] = [];

  children.push(heading("BAB II GAMBARAN UMUM PERUSAHAAN"));
  children.push(para([], { spaceAfter: 80 }));

  const subBabs: [string, string][] = [
    ["2.1. Sejarah Singkat Perusahaan", ""],
    ["2.2. Visi dan Misi Perusahaan", ""],
    ["2.3. Bidang Usaha Perusahaan", ""],
    ["2.4. Struktur Organisasi Perusahaan", ""],
  ];

  for (const [judul, isi] of subBabs) {
    children.push(subHeading(judul));
    children.push(para([], { spaceAfter: 50 }));
    if (isi && isi.trim().length > 0) {
      children.push(...bodyLines(isi));
    } else {
      children.push(
        bodyLine(
          `${student.nama_perusahaan} adalah perusahaan yang bergerak di bidang ${student.bidang_usaha} dengan lokasi di ${student.alamat_perusahaan}.`
        )
      );
    }
    children.push(para([], { spaceAfter: 70 }));
  }

  return children;
}

async function buildBabIII(
  student: StudentData,
  generated: GeneratedContent,
  images: ReportImage[]
): Promise<Paragraph[]> {
  const children: Paragraph[] = [];

  children.push(heading("BAB III PEMBAHASAN & PELAKSANAAN PRAKERIN"));
  children.push(para([], { spaceAfter: 80 }));

  const subBabs: [string, string][] = [
    ["3.1. Landasan Teori", ""],
    ["3.2. Alat dan Bahan", ""],
    ["3.3. Langkah Kerja / Implementasi Prakerin", generated.bab_iii || ""],
    ["3.4. Diagram / Ilustrasi Teknis", ""],
  ];

  for (const [judul, isi] of subBabs) {
    children.push(subHeading(judul));
    children.push(para([], { spaceAfter: 50 }));
    if (isi && isi.trim().length > 0) {
      children.push(...bodyLines(isi));
    } else {
      children.push(
        bodyLine(
          "Selama pelaksanaan Prakerin, siswa terlibat dalam berbagai kegiatan yang terkait langsung dengan kompetensi keahlian yang dimiliki."
        )
      );
    }
    children.push(para([], { spaceAfter: 70 }));
  }

  const teknisImages = images.filter((img) => img.section === "teknis" || img.section === "diagram");
  if (teknisImages.length > 0) {
    children.push(subHeading("3.4.1. Ilustrasi / Diagram Teknis Pendukung"));
    children.push(para([], { spaceAfter: 50 }));
    for (const img of teknisImages) {
      try {
        const buf = await fetchImageBuffer(img.url);
        children.push(
          centerPara([new ImageRun({ data: buf, transformation: { width: 300, height: 200 } })])
        );
        children.push(
          centerPara([new TextRun({ text: img.caption || "Gambar ilustrasi teknis", size: 20, italics: true, color: "64748B" })])
        );
        children.push(para([], { spaceAfter: 50 }));
      } catch {
        // Gambar gagal dimuat (mis. diagram SVG) — tetap tampilkan keterangannya.
        children.push(
          centerPara([
            new TextRun({
              text: `[${img.caption || "Ilustrasi teknis"}]`,
              size: 20,
              italics: true,
              color: "64748B",
            }),
          ])
        );
        children.push(para([], { spaceAfter: 50 }));
      }
    }
  }

  return children;
}

function buildBabIV(generated: GeneratedContent): Paragraph[] {
  const children: Paragraph[] = [];

  children.push(heading("BAB IV PENUTUP"));
  children.push(para([], { spaceAfter: 80 }));

  const subBabs: [string, string][] = [
    ["4.1. Kesimpulan", generated.bab_iv || ""],
    ["4.2. Saran", ""],
  ];

  for (const [judul, isi] of subBabs) {
    children.push(subHeading(judul));
    children.push(para([], { spaceAfter: 50 }));
    if (isi && isi.trim().length > 0) {
      children.push(...bodyLines(isi));
    } else {
      children.push(
        bodyLine("Prakerin memberikan pengalaman langsung yang sangat bernilai bagi perkembangan keterampilan siswa.")
      );
    }
    children.push(para([], { spaceAfter: 70 }));
  }

  return children;
}

async function buildLampiranDokumentasi(images: ReportImage[]): Promise<(Paragraph | Table)[]> {
  const children: (Paragraph | Table)[] = [];

  children.push(heading("LAMPIRAN DOKUMENTASI KEGIATAN"));
  children.push(para([], { spaceAfter: 80 }));

  const fotoImages = images.filter((img) => img.section !== "teknis" && img.section !== "diagram");

  if (fotoImages.length === 0) {
    children.push(bodyLine("Tidak ada foto dokumentasi yang diunggah."));
    return children;
  }

  const rows: TableRow[] = [];
  for (let i = 0; i < fotoImages.length; i += 2) {
    const cells: TableCell[] = [];
    const pair = fotoImages.slice(i, i + 2);

    for (const img of pair) {
      const cellContent: Paragraph[] = [];
      try {
        const buf = await fetchImageBuffer(img.url);
        cellContent.push(
          centerPara([new ImageRun({ data: buf, transformation: { width: 220, height: 165 } })])
        );
      } catch {
        cellContent.push(leftPara([new TextRun({ text: "[Gagal memuat gambar]" })]));
      }
      cellContent.push(para([], { spaceAfter: 30 }));
      cellContent.push(
        centerPara([new TextRun({ text: img.caption || "Dokumentasi PKL", size: 18, italics: true, color: "64748B" })])
      );

      cells.push(
        new TableCell({
          width: { size: convertMillimetersToTwip(75), type: WidthType.DXA },
          verticalAlign: VerticalAlign.CENTER,
          children: cellContent,
        })
      );
    }

    if (cells.length === 1) {
      cells.push(
        new TableCell({
          width: { size: convertMillimetersToTwip(75), type: WidthType.DXA },
          children: [],
        })
      );
    }

    rows.push(new TableRow({ children: cells }));
  }

  const lampiranTable = new Table({
    layout: TableLayoutType.FIXED,
    width: { size: convertMillimetersToTwip(160), type: WidthType.DXA },
    borders: {
      top: borderLine(BorderStyle.SINGLE, 4, "B0B7C3"),
      bottom: borderLine(BorderStyle.SINGLE, 4, "B0B7C3"),
      left: borderLine(BorderStyle.SINGLE, 4, "B0B7C3"),
      right: borderLine(BorderStyle.SINGLE, 4, "B0B7C3"),
      insideHorizontal: borderLine(BorderStyle.SINGLE, 4, "B0B7C3"),
      insideVertical: borderLine(BorderStyle.SINGLE, 4, "B0B7C3"),
    },
    rows,
  });

  children.push(lampiranTable);
  return children;
}

/* ------------------------------------------------------------------ */
/* Main export                                                        */
/* ------------------------------------------------------------------ */

export async function generateDocxBuffer(
  report: Report,
  opts: { schoolLogoUrl?: string } = {}
): Promise<Buffer> {
  const student: StudentData = report.student_data as StudentData;
  const generated: GeneratedContent = report.generated_content as GeneratedContent;
  const images: ReportImage[] = report.images || [];

  const builders: Array<Promise<(Paragraph | Table)[]>> = [
    buildCover(student, opts.schoolLogoUrl),
    Promise.resolve(buildPengesahan(student)),
    Promise.resolve(buildPengantarDaftarIsi(generated)),
    Promise.resolve(buildBabI(student, generated)),
    Promise.resolve(buildBabII(student, generated)),
    buildBabIII(student, generated, images),
    Promise.resolve(buildBabIV(generated)),
    buildLampiranDokumentasi(images),
  ];

  const resolved: (Paragraph | Table)[][] = await Promise.all(builders);

  const allChildren: (Paragraph | Table)[] = [];
  resolved.forEach((children, index) => {
    allChildren.push(...children);
    if (index < resolved.length - 1) {
      allChildren.push(pageBreakPara());
    }
  });

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: FONT, size: BODY_SIZE },
          paragraph: { spacing: { line: LINE } },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: {
              orientation: "portrait",
              width: convertMillimetersToTwip(210),
              height: convertMillimetersToTwip(297),
            },
            margin: {
              top: convertMillimetersToTwip(40),
              bottom: convertMillimetersToTwip(30),
              left: convertMillimetersToTwip(40),
              right: convertMillimetersToTwip(30),
            },
          },
        },
        children: allChildren,
      },
    ],
  });

  return Packer.toBuffer(doc);
}
