import type { Metadata } from "next";
import Link from "next/link";
import { DemoBanner } from "@/components/site/demo-banner";
import { Logo } from "@/components/ui/logo";
import { requireAdmin } from "@/lib/auth/viewer";
import { AdminNav } from "./admin-nav";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin · M2U Personality Buddy" }, robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireAdmin();
  return (
    <div className="min-h-dvh bg-mist/60">
      <DemoBanner />
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3"><Link href="/admin" aria-label="Admin home"><Logo /></Link><span className="rounded-full bg-maroon-800 px-2.5 py-0.5 text-xs font-bold text-white">Admin</span></div>
          <div className="flex items-center gap-4 text-sm"><span className="hidden text-slate-text sm:inline">{viewer.email} · {viewer.adminRole}</span><Link href="/dashboard" className="font-semibold text-teal-700 hover:underline">Back to portal</Link></div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[13rem_1fr]">
        <AdminNav role={viewer.adminRole!} />
        <main id="main" className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
