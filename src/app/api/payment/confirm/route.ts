/**
 * PrakerinGen — /api/payment/confirm
 * Memverifikasi status transaksi LANGSUNG ke Midtrans (bukan hanya menunggu webhook),
 * lalu menandai PAID + menambah kredit secara idempoten.
 */

import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createServiceSupabaseClient } from "@/lib/supabase/service";
import { MIDTRANS_BASE_URL, getServerKey } from "@/lib/midtrans";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const supabase = createServerSupabaseClient();
    const service = createServiceSupabaseClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const orderId = body?.order_id as string | undefined;
    if (!orderId) {
      return NextResponse.json({ error: "order_id wajib diisi" }, { status: 400 });
    }

    const { data: tx } = await service
      .from("transactions")
      .select("*")
      .eq("order_id", orderId)
      .eq("user_id", session.user.id)
      .single();

    if (!tx) {
      return NextResponse.json({ error: "Transaksi tidak ditemukan" }, { status: 404 });
    }

    if (tx.status === "PAID") {
      const { data: profile } = await service
        .from("profiles")
        .select("credits")
        .eq("id", tx.user_id)
        .single();
      return NextResponse.json({
        paid: true,
        status: "PAID",
        credits: profile?.credits ?? 0,
      });
    }

    // Tanya langsung ke Midtrans status endpoint
    const serverKey = getServerKey();
    const encoded = Buffer.from(`${serverKey}:`).toString("base64");
    const midtransRes = await fetch(
      `${MIDTRANS_BASE_URL}/v2/${encodeURIComponent(orderId)}/status`,
      {
        headers: {
          Accept: "application/json",
          Authorization: `Basic ${encoded}`,
        },
        cache: "no-store",
      }
    );

    const statusJson: any = await midtransRes.json().catch(() => ({}));
    const txStatus: string = statusJson.transaction_status ?? "pending";
    const fraudStatus: string = statusJson.fraud_status ?? "accept";

    const isPaid =
      (txStatus === "settlement" || txStatus === "capture") &&
      fraudStatus !== "challenge";

    if (!isPaid) {
      return NextResponse.json({ paid: false, status: txStatus });
    }

    // Klaim atomik: hanya satu proses yang boleh menambah kredit.
    const { data: claimed } = await service
      .from("transactions")
      .update({
        status: "PAID",
        payment_type: statusJson.payment_type ?? tx.payment_type ?? null,
      })
      .eq("id", tx.id)
      .neq("status", "PAID")
      .select("id");

    let credits = 0;
    if (claimed && claimed.length > 0) {
      const { data: profile } = await service
        .from("profiles")
        .select("credits")
        .eq("id", tx.user_id)
        .single();
      const current = profile?.credits ?? 0;
      const { data: updated } = await service
        .from("profiles")
        .update({ credits: current + (tx.credits_added ?? 1) })
        .eq("id", tx.user_id)
        .select("credits")
        .single();
      credits = updated?.credits ?? current + (tx.credits_added ?? 1);
    } else {
      const { data: profile } = await service
        .from("profiles")
        .select("credits")
        .eq("id", tx.user_id)
        .single();
      credits = profile?.credits ?? 0;
    }

    return NextResponse.json({ paid: true, status: txStatus, credits });
  } catch (err: any) {
    console.error("[payment/confirm]", err);
    return NextResponse.json(
      { error: err.message || "Gagal memverifikasi pembayaran" },
      { status: 500 }
    );
  }
}
