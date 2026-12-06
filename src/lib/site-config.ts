/**
 * ============================================================
 *  KONFIGURASI UTAMA PRAKERINGEN
 *  Ubah nilai di bawah ini untuk memperbarui seluruh aplikasi
 *  (landing page, dashboard, dan API pembayaran).
 * ============================================================
 */
export const SITE_CONFIG = {
  /** Harga 1 laporan dalam Rupiah (tanpa titik/koma). Ubah di sini saja. */
  reportPrice: 20000,

  /** Harga coret pembanding (jasa ketik biasa). Set 0 untuk menyembunyikan. */
  compareAtPrice: 50000,

  /** Jumlah kredit yang ditambahkan setiap 1 pembayaran sukses. */
  reportCredits: 1,

  /**
   * Nomor WhatsApp admin — format internasional TANPA tanda "+".
   * Contoh: 6281234567890 (62 = kode Indonesia, lalu nomor tanpa 0 di depan).
   */
  whatsappNumber: "6281234567890",

  /** Pesan otomatis yang terisi saat pengunjung membuka WhatsApp. */
  whatsappMessage: "Halo Admin PrakerinGen, saya butuh bantuan.",
};

/** Persentase hemat dari harga coret. */
export function getDiscountPercent(): number {
  if (SITE_CONFIG.compareAtPrice <= 0) return 0;
  return Math.round(
    (1 - SITE_CONFIG.reportPrice / SITE_CONFIG.compareAtPrice) * 100
  );
}

/** URL WhatsApp siap pakai (wa.me). */
export function getWhatsAppUrl(): string {
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(
    SITE_CONFIG.whatsappMessage
  )}`;
}
