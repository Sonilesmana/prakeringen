export type TransactionStatus = "PENDING" | "PAID" | "FAILED" | "EXPIRED";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  school_name: string;
  credits: number;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  order_id: string;
  amount: number;
  credits_added: number;
  status: TransactionStatus;
  snap_token: string | null;
  payment_type: string | null;
  created_at: string;
}

export interface StudentData {
  nama: string;
  nis: string;
  jurusan: string;
  kompetensi_keahlian: string;
  nama_sekolah: string;
  kepala_sekolah: string;
  pembimbing_sekolah: string;
  nama_perusahaan: string;
  bidang_usaha: string;
  alamat_perusahaan: string;
  nama_pimpinan: string;
  pembimbing_industri: string;
  periode_mulai: string;
  periode_selesai: string;
  judul_laporan: string;
  uraian_pekerjaan: string[];
  daftar_kegiatan: { tanggal: string; kegiatan: string }[];
}

export interface GeneratedContent {
  kata_pengantar: string;
  daftar_isi: string;
  bab_i: string;
  bab_ii: string;
  bab_iii: string;
  bab_iv: string;
}

export interface ReportImage {
  url: string;
  caption: string;
  section: string;
}

export interface Report {
  id: string;
  user_id: string;
  title: string;
  student_data: StudentData;
  generated_content: GeneratedContent;
  images: ReportImage[];
  is_unlocked: boolean;
  created_at: string;
}

export interface CreateSnapResponse {
  token: string;
  redirect_url: string;
}
