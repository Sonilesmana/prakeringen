/**
 * PrakerinGen — /api/payment/mode
 * Diagnostik aman: menunjukkan apakah aplikasi berjalan di mode SANDBOX
 * atau PRODUCTION, tanpa membocorkan kunci rahasia apa pun.
 *
 * Kunci Midtrans sandbox selalu berawalan "SB-Mid-", production tidak.
 */

import { NextResponse } from "next/server";
import { isSandbox } from "@/lib/midtrans";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function detectKeyType(key: string | undefined): "sandbox" | "production" | "missing" {
  if (!key) return "missing";
  return key.startsWith("SB-Mid-") ? "sandbox" : "production";
}

export async function GET() {
  return NextResponse.json({
    sandbox: isSandbox,
    payment_mode: process.env.NEXT_PUBLIC_PAYMENT_MODE ?? "(tidak diatur → SANDBOX)",
    server_key_type: detectKeyType(process.env.MIDTRANS_SERVER_KEY),
    client_key_type: detectKeyType(process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY),
    app_url: process.env.NEXT_PUBLIC_APP_URL ?? "(tidak diatur)",
    webhook_url: `${
      process.env.NEXT_PUBLIC_APP_URL ?? "https://prakeringen.vercel.app"
    }/api/payment/webhook`,
    consistent:
      detectKeyType(process.env.MIDTRANS_SERVER_KEY) ===
      (isSandbox ? "sandbox" : "production"),
  });
}
