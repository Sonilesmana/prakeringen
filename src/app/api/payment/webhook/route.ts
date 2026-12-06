/**
 * PrakerinGen — /api/payment/webhook
 * Terima notifikasi Midtrans, verifikasi signature_key (SHA512),
 * update transaksi dan tambah kredit ke profiles secara atomic.
 */

import { NextResponse } from "next/server";
import { createServiceSupabaseClient } from "@/lib/supabase/service";
import { verifyMidtransSignature, getServerKey } from "@/lib/midtrans";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const service = createServiceSupabaseClient();
    const body = await req.json();

    const {
      order_id,
      status_code,
      gross_amount,
      signature_key,
      transaction_status,
      payment_type,
    } = body;

    if (!order_id || !signature_key) {
      return NextResponse.json({ error: "Parameter webhook tidak lengkap" }, { status: 400 });
    }

    // Verifikasi signature
    const valid = verifyMidtransSignature({
      order_id,
      status_code,
      gross_amount,
      signature_key,
    });

    if (!valid) {
      console.warn("[webhook] Signature tidak valid untuk order", order_id);
      return NextResponse.json({ error: "Signature tidak valid" }, { status: 401 });
    }

    // Ambil transaksi
    const { data: tx } = await service
      .from("transactions")
      .select("*")
      .eq("order_id", order_id)
      .single();

    if (!tx) {
      return NextResponse.json({ error: "Transaksi tidak ditemukan" }, { status: 404 });
    }

    // Jika sudah diproses, abaikan (idempotensi)
    if (tx.status === "PAID") {
      return NextResponse.json({ ok: true, message: "Sudah diproses" });
    }

    const isPaid =
      transaction_status === "settlement" ||
      transaction_status === "capture";

    const newStatus = isPaid ? "PAID" : transaction_status === "deny" || transaction_status === "expire" || transaction_status === "cancel" ? "FAILED" : "PENDING";

    // Klaim atomik: hanya satu pemroses yang boleh mengubah status & menambah kredit.
    // Ini mencegah kredit ganda bila Midtrans mengirim webhook berkali-kali.
    const { data: claimed } = await service
      .from("transactions")
      .update({
        status: newStatus,
        payment_type: payment_type || null,
      })
      .eq("id", tx.id)
      .neq("status", "PAID")
      .select("id");

    const didClaim = Array.isArray(claimed) && claimed.length > 0;

    // Jika berhasil bayar, tambah kredit (sekali saja)
    if (didClaim && isPaid && tx.user_id) {
      const { data: profile } = await service
        .from("profiles")
        .select("credits")
        .eq("id", tx.user_id)
        .single();

      const currentCredits = profile?.credits ?? 0;
      await service
        .from("profiles")
        .update({ credits: currentCredits + (tx.credits_added ?? 1) })
        .eq("id", tx.user_id);

      console.log(
        `[webhook] Order ${order_id} PAID. User ${tx.user_id} +${tx.credits_added} kredit.`
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    console.error("[payment/webhook]", err);
    return NextResponse.json({ error: err.message || "Gagal memproses webhook" }, { status: 500 });
  }
}
