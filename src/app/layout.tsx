import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "PrakerinGen — Laporan Prakerin PKL SMK Otomatis",
  description:
    "Buat Laporan Praktik Kerja Industri (PKL) SMK otomatis lengkap dengan gambar ilustrasi dan export Word .DOCX. Sistem paywall berbasis kredit, pembayaran Midtrans.",
  keywords: ["prakerin", "pkl", "laporan prakerin", "smk", "ai", "docx"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
