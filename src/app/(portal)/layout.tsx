import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { PortalMobileNav, PortalSidebar } from "@/components/portal/portal-nav";
import { DemoBanner } from "@/components/site/demo-banner";
import { TIER_LABEL } from "@/content/plans";
import { requireViewer } from "@/lib/auth/viewer";
import { signOutAction } from "../(auth)/actions";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const viewer = await requireViewer();
  const footer = (
    <div className="rounded-2xl bg-white/5 p-3">
      <p className="truncate text-sm font-semibold text-white">{viewer.profile.display_name ?? viewer.email}</p>
      <p className="text-xs text-white/50">{TIER_LABEL[viewer.tier]} member</p>
      <form action={signOutAction} className="mt-2">
        <button className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/60 hover:text-white">
          <LogOut aria-hidden className="h-3.5 w-3.5" /> Sign out
        </button>
      </form>
    </div>
  );
  return (
    <div className="min-h-dvh bg-mist/60">
      <DemoBanner />
      <div className="flex">
        <PortalSidebar isAdmin={!!viewer.adminRole} footer={footer} />
        <div className="min-w-0 flex-1">
          <PortalMobileNav isAdmin={!!viewer.adminRole} footer={footer} />
          <main id="main" className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8 sm:py-10">{children}</main>
        </div>
      </div>
    </div>
  );
}
