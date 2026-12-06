/**
 * Midtrans Snap API helper.
 * Dukung SANDBOX & PRODUCTION. Verifikasi signature webhook pakai SHA512.
 */

const isSandbox = process.env.NEXT_PUBLIC_PAYMENT_MODE !== "PRODUCTION";

export const MIDTRANS_BASE_URL = isSandbox
  ? "https://api.sandbox.midtrans.com"
  : "https://api.midtrans.com";

export const SNAP_BASE_URL = isSandbox
  ? "https://app.sandbox.midtrans.com/snap"
  : "https://app.midtrans.com/snap";

export function getServerKey(): string {
  const key = process.env.MIDTRANS_SERVER_KEY;
  if (!key) {
    throw new Error("MIDTRANS_SERVER_KEY tidak diatur");
  }
  return key;
}

export function getClientKey(): string {
  const key = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;
  if (!key) {
    throw new Error("NEXT_PUBLIC_MIDTRANS_CLIENT_KEY tidak diatur");
  }
  return key;
}

/**
 * Kunci Midtrans sandbox selalu berawalan "SB-Mid-", production tidak.
 * Dipakai untuk mendeteksi salah pasang kunci (sandbox vs production).
 */
export function detectKeyType(
  key: string | undefined
): "sandbox" | "production" | "missing" {
  if (!key) return "missing";
  return key.startsWith("SB-Mid-") ? "sandbox" : "production";
}

/** True bila kunci Midtrans yang dipasang sesuai dengan mode yang dipilih. */
export function isKeyModeConsistent(): boolean {
  return detectKeyType(process.env.MIDTRANS_SERVER_KEY) === (isSandbox ? "sandbox" : "production");
}

/**
 * Buat Snap token via Midtrans API (v2).
 */
export async function createSnapTransaction(payload: {
  order_id: string;
  gross_amount: number;
  item_details: { name: string; price: number; quantity: number }[];
  customer_details: {
    first_name: string;
    last_name: string;
    email: string;
    phone?: string;
  };
  callbacks?: {
    finish?: string;
  };
}) {
  const serverKey = getServerKey();
  const encoded = Buffer.from(`${serverKey}:`).toString("base64");

  const body = {
    transaction_details: {
      order_id: payload.order_id,
      gross_amount: payload.gross_amount,
    },
    item_details: payload.item_details,
    customer_details: payload.customer_details,
    callbacks: {
      finish: `${
        process.env.NEXT_PUBLIC_APP_URL ?? "https://prakeringen.vercel.app"
      }/dashboard/reports?payment=success`,
      ...(payload.callbacks || {}),
    },
    // Tanpa `enabled_payments`: Snap menampilkan semua metode yang aktif
    // di akun Midtrans Anda (QRIS, VA, e-wallet, kartu) secara otomatis.
  };

  const res = await fetch(`${MIDTRANS_BASE_URL}/v2/snap`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Basic ${encoded}`,
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(
      `Midtrans Snap gagal (${res.status}): ${text}`
    );
  }

  return res.json();
}

/**
 * Verifikasi signature key Midtrans webhook.
 * signature_key = SHA512(order_id + status_code + gross_amount + server_key)
 */
export function verifyMidtransSignature(params: {
  order_id: string;
  status_code: string | number;
  gross_amount: string | number;
  signature_key: string;
}): boolean {
  const serverKey = getServerKey();
  const crypto = require("crypto");
  const hash = crypto
    .createHash("sha512")
    .update(
      `${params.order_id}${params.status_code}${params.gross_amount}${serverKey}`
    )
    .digest("hex");
  return hash === params.signature_key;
}

export { isSandbox };
