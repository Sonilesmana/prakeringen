"use client";

export const dynamic = "force-dynamic";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Mail, Lock, User, School } from "lucide-react";

export default function RegisterPage() {
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    school_name: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { error: err, data } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: {
        data: {
          full_name: form.full_name,
          school_name: form.school_name,
        },
      },
    });
    setLoading(false);
    if (err) {
      setError(err.message);
      return;
    }
    if (data.user) {
      router.replace("/dashboard?registered=1");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas px-4">
      <Card className="w-full max-w-md shadow-lift">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">Daftar Akun Baru</CardTitle>
          <CardDescription>
            Buat akun untuk mulai membuat laporan Prakerin.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 p-3 rounded-xl bg-destructive/50 text-destructive text-sm border border-destructive/20">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="full_name">Nama Lengkap</Label>
              <div className="flex items-center rounded-xl border border-line bg-surface px-3 py-2 focus-within:ring-2 focus-within:ring-navy focus-within:border-navy">
                <User className="w-4 h-4 text-muted mr-2" />
                <Input id="full_name" placeholder="Nama lengkap Anda" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="school_name">Nama Sekolah</Label>
              <div className="flex items-center rounded-xl border border-line bg-surface px-3 py-2 focus-within:ring-2 focus-within:ring-navy focus-within:border-navy">
                <School className="w-4 h-4 text-muted mr-2" />
                <Input id="school_name" placeholder="Contoh: SMK YP 79 Majalaya" value={form.school_name} onChange={(e) => setForm({ ...form, school_name: e.target.value })} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <div className="flex items-center rounded-xl border border-line bg-surface px-3 py-2 focus-within:ring-2 focus-within:ring-navy focus-within:border-navy">
                <Mail className="w-4 h-4 text-muted mr-2" />
                <Input id="email" type="email" placeholder="nama@sekolah.sch.id" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Kata Sandi</Label>
              <div className="flex items-center rounded-xl border border-line bg-surface px-3 py-2 focus-within:ring-2 focus-within:ring-navy focus-within:border-navy">
                <Lock className="w-4 h-4 text-muted mr-2" />
                <Input id="password" type="password" placeholder="Minimal 6 karakter" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Membuat akun..." : "Daftar & Masuk"}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <button
            onClick={() => {
              const supabase = createClient();
              supabase.auth.signInWithOAuth({
                provider: "google",
                options: {
                  redirectTo: `${process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}/auth/callback`,
                },
              });
            }}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-line bg-surface px-4 py-3 text-sm font-medium text-ink hover:bg-canvas transition"
          >
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#EA4335] text-white text-xs font-bold">G</span>
            Daftar dengan Google
          </button>
          <p className="text-xs text-center text-muted">
            Sudah punya akun?{" "}
            <Link href="/login" className="font-semibold text-navy hover:underline">
              Masuk di sini
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
