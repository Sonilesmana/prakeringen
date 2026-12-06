import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const supabase = createServerSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-canvas">
      <nav className="fixed inset-y-0 left-0 z-40 w-64 border-r border-line bg-surface shadow-soft">
        <div className="flex items-center gap-2 px-6 py-6">
          <div className="w-7 h-7 rounded-xl bg-navy flex items-center justify-center text-white font-bold">P</div>
          <span className="font-bold text-lg text-navy">PrakerinGen</span>
        </div>
        <div className="mt-6 space-y-1 px-4">
          <NavItem href="/dashboard" icon="LayoutDashboard" label="Beranda" />
          <NavItem href="/dashboard/create" icon="FilePlus" label="Buat Laporan" />
          <NavItem href="/dashboard/reports" icon="BookOpen" label="Laporan Saya" />
        </div>
        <div className="mt-auto px-6 pb-8">
          <div className="px-4 py-3 rounded-xl border border-line bg-canvas/50 text-sm text-muted">
            {session.user.email}
          </div>
        </div>
      </nav>

      <div className="ml-64 pt-8 pb-12 px-6 sm:px-8 lg:px-12 max-w-7xl mx-auto">
        {children}
      </div>
    </div>
  );
}

function NavItem({
  href,
  icon,
  label,
}: {
  href: string;
  icon: string;
  label: string;
}) {
  const Icon =
    icon === "LayoutDashboard" ? LayoutDashboard :
    icon === "FilePlus" ? FilePlus :
    icon === "BookOpen" ? BookOpen :
    User;
  return (
    <a
      href={href}
      className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-muted hover:bg-navy/5 hover:text-navy transition"
    >
      <Icon className="w-4 h-4" />
      {label}
    </a>
  );
}

function LayoutDashboard({ className }: { className?: string }) {
  return (
    <svg className={className ?? "w-4 h-4"} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  );
}

function FilePlus({ className }: { className?: string }) {
  return (
    <svg className={className ?? "w-4 h-4"} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4V4m0 2h2m-2 2l-2 2m2-2l2 2m-2-2H7m10 2l-2 2m2-2l2 2m-2-2h-2m0 2v2m-2-2l-2-2m2 2l2 2" />
    </svg>
  );
}

function BookOpen({ className }: { className?: string }) {
  return (
    <svg className={className ?? "w-4 h-4"} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4V4m0 2h2m-2 2l-2 2m2-2l2 2m-2-2H7m10 2l-2 2m2-2l2 2m-2-2h-2m0 2v2m-2-2l-2-2m2 2l2 2" />
    </svg>
  );
}

function User({ className }: { className?: string }) {
  return (
    <svg className={className ?? "w-4 h-4"} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );
}
