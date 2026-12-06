"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { formatRupiah } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/site-config";

interface SnapResult {
  order_id?: string;
  transaction_status?: string;
}

interface SnapOptions {
  onSuccess?: (result: SnapResult) => void;
  onPending?: (result: SnapResult) => void;
  onError?: (result: SnapResult) => void;
  onClose?: () => void;
}

declare global {
  interface Window {
    snap?: { pay: (token: string, options?: SnapOptions) => void };
  }
}

async function loadSnapScript(sandbox: boolean, clientKey: string): Promise<void> {
  const src = sandbox
    ? "https://app.sandbox.midtrans.com/snap/snap.js"
    : "https://app.midtrans.com/snap/snap.js";

  const existing = document.querySelector<HTMLScriptElement>(
    `script[src="${src}"]`
  );
  if (existing && window.snap) return;

  await new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.setAttribute("data-client-key", clientKey);
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Gagal memuat Midtrans Snap."));
    document.body.appendChild(script);
  });
}

/**
 * Tanya server untuk memverifikasi status ke Midtrans.
 * Webhook bisa saja belum diproses, jadi kita poll beberapa kali.
 */
async function waitForPaid(orderId: string, attempts = 10): Promise<boolean> {
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch("/api/payment/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_id: orderId }),
      });
      const data = await res.json();
      if (data.paid) return true;
    } catch {
      // coba lagi
    }
    if (i < attempts - 1) {
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  return false;
}

interface PayButtonProps {
  onPaid?: () => void | Promise<void>;
  refreshOnSuccess?: boolean;
  label?: string;
  className?: string;
  variant?: "default" | "destructive" | "outline" | "ghost" | "link";
  size?: "default" | "sm" | "lg";
}

export function PayButton({
  onPaid,
  refreshOnSuccess = false,
  label,
  className,
  variant = "default",
  size = "default",
}: PayButtonProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [note, setNote] = useState("");

  const handleClick = async () => {
    if (loading) return;
    setLoading(true);
    setError("");
    setNote("");

    try {
      const res = await fetch("/api/payment/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal membuat transaksi pembayaran.");
      }

      await loadSnapScript(Boolean(data.sandbox), data.client_key);
      if (!window.snap) {
        throw new Error("Midtrans Snap belum siap. Coba muat ulang halaman.");
      }

      window.snap.pay(data.snap_token, {
        onSuccess: async (result) => {
          const orderId = result?.order_id || data.order_id;
          const paid = await waitForPaid(orderId);
          if (!paid) {
            setError(
              "Pembayaran diterima tetapi belum terkonfirmasi. Tunggu sebentar lalu coba lagi."
            );
            setLoading(false);
            return;
          }
          try {
            if (onPaid) {
              await onPaid();
            } else if (refreshOnSuccess) {
              router.refresh();
            } else {
              window.location.reload();
            }
          } catch (err: any) {
            setError(err?.message || "Gagal melanjutkan setelah pembayaran.");
          } finally {
            setLoading(false);
          }
        },
        onPending: () => {
          setNote(
            "Pembayaran masih menunggu penyelesaian. Selesaikan pembayaran pada aplikasi e-wallet/QRIS Anda lalu muat ulang halaman."
          );
          setLoading(false);
        },
        onError: () => {
          setError("Pembayaran gagal. Silakan coba lagi.");
          setLoading(false);
        },
        onClose: () => {
          setLoading(false);
        },
      });
    } catch (err: any) {
      setError(err?.message || "Terjadi kesalahan.");
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <Button
        type="button"
        onClick={handleClick}
        disabled={loading}
        variant={variant}
        size={size}
        className={className}
      >
        {loading
          ? "Memproses…"
          : label ?? `Bayar ${formatRupiah(SITE_CONFIG.reportPrice)}`}
      </Button>
      {note && <p className="mt-2 text-xs text-warning">{note}</p>}
      {error && <p className="mt-2 text-xs text-danger">{error}</p>}
    </div>
  );
}
