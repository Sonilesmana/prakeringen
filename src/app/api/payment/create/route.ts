/**
 * PrakerinGen — /api/payment/create
 * Buat transaksi Midtrans Snap, simpan record transactions (PENDING),
 * kembalikan snap_token + redirect_url untuk frontend.
 */

import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createServiceSupabaseClient } from "@/lib/supabase/service";
import { createSnapTransaction, getClientKey, isSandbox, detectKeyType } from "@/lib/midtrans";
import { SITE_CONFIG } from "@/lib/site-config";
import { generateOrderId } from "@/lib/utils";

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

    // PENTING: harga & jumlah kredit SELALU diambil dari konfigurasi server,
    // bukan dari body request, agar tidak bisa dimanipulasi oleh client.
    const amount = SITE_CONFIG.reportPrice;
    const credits_added = SITE_CONFIG.reportCredits;

    // Cegah transaksi gagal karena salah pasang kunci (sandbox vs production).
    const keyType = detectKeyType(process.env.MIDTRANS_SERVER_KEY);
    if (keyType === "missing") {
      return NextResponse.json(
        { error: "MIDTRANS_SERVER_KEY belum diatur di environment variable." },
        { status: 500 }
      );
    }
    if ((keyType === "sandbox") !== isSandbox) {
      return NextResponse.json(
        {
          error:
            keyType === "sandbox"
              ? "Mode pembayaran PRODUCTION tetapi kunci Midtrans yang dipasang adalah kunci SANDBOX. Samakan pengaturannya."
              : "Mode pembayaran SANDBOX tetapi kunci Midtrans yang dipasang adalah kunci PRODUCTION. Ganti ke kunci sandbox (berawalan SB-Mid-) atau ubah NEXT_PUBLIC_PAYMENT_MODE menjadi PRODUCTION.",
          code: "MIDTRANS_KEY_MODE_MISMATCH",
        },
        { status: 503 }
      );
    }

    const orderId = generateOrderId();

    // Simpan record transaksi (PENDING)
    const { data: tx, error: insertErr } = await service
      .from("transactions")
      .insert([
        {
          user_id: session.user.id,
          order_id: orderId,
          amount,
          credits_added,
          status: "PENDING",
          snap_token: null,
          payment_type: null,
        },
      ])
      .select()
      .single();

    if (insertErr) throw insertErr;

    // Ambil data user untuk customer_details
    const { data: profile } = await service
      .from("profiles")
      .select("full_name, email")
      .eq("id", session.user.id)
      .single();

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

    // Buat Snap token via Midtrans
    const snap = await createSnapTransaction({
      order_id: orderId,
      gross_amount: amount,
      item_details: [
        {
          name: "Kredit Laporan Prakerin",
          price: amount,
          quantity: 1,
        },
      ],
      customer_details: {
        first_name: profile?.full_name || session.user.email || "Pelanggan",
        last_name: "",
        email: profile?.email || session.user.email || "",
      },
      callbacks: {
        finish: `${appUrl}/dashboard/reports?payment=success&order_id=${orderId}`,
      },
    });

    // Simpan snap_token ke transaksi
    await service
      .from("transactions")
      .update({ snap_token: snap.token })
      .eq("id", tx.id);

    return NextResponse.json({
      ok: true,
      order_id: orderId,
      transaction_id: tx.id,
      snap_token: snap.token,
      redirect_url: snap.redirect_url,
      client_key: getClientKey(),
      sandbox: isSandbox,
      amount,
    });
  } catch (err: any) {
    console.error("[payment/create]", err);
    return NextResponse.json(
      { error: err.message || "Gagal membuat transaksi pembayaran" },
      { status: 500 }
    );
  }
}
