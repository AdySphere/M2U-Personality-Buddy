"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen, Briefcase, Compass, FingerprintPattern, Gauge, Home, LayoutGrid, Menu, MessageCircle, Mic, Settings, Shield, Target, X,
} from "lucide-react";
import { Logo } from "@/components/ui/logo";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/worlds", label: "Growth worlds", icon: LayoutGrid },
  { href: "/discover", label: "Discover yourself", icon: FingerprintPattern },
  { href: "/journal", label: "Journal", icon: BookOpen },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/sora", label: "SORA", icon: MessageCircle },
  { section: "Practice tools" },
  { href: "/interview", label: "Interview Lab", icon: Briefcase },
  { href: "/practice", label: "Communication", icon: Mic },
  { href: "/scenarios", label: "Scenarios", icon: Compass },
  { href: "/check-in", label: "Confidence check-in", icon: Gauge },
] as const;

function Links({ isAdmin, onNavigate }: { isAdmin: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");
  return (
    <nav aria-label="Portal" className="flex flex-1 flex-col">
      <ul className="space-y-0.5">
        {NAV.map((item, i) =>
          "section" in item ? (
            <li key={i} className="px-3 pb-1 pt-5 text-[0.7rem] font-bold uppercase tracking-widest text-white/40">{item.section}</li>
          ) : (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={isActive(item.href) ? "page" : undefined}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/70 transition hover:bg-white/5 hover:text-white aria-[current=page]:bg-white/10 aria-[current=page]:text-white"
              >
                <item.icon aria-hidden className="h-4 w-4" />
                {item.label}
              </Link>
            </li>
          ),
        )}
      </ul>
      <ul className="mt-auto space-y-0.5 border-t border-white/10 pt-4">
        {isAdmin && (
          <li>
            <Link href="/admin" onClick={onNavigate} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/70 hover:bg-white/5 hover:text-white">
              <Shield aria-hidden className="h-4 w-4" /> Admin
            </Link>
          </li>
        )}
        <li>
          <Link href="/settings" onClick={onNavigate} aria-current={isActive("/settings") ? "page" : undefined} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-white/70 hover:bg-white/5 hover:text-white aria-[current=page]:bg-white/10 aria-[current=page]:text-white">
            <Settings aria-hidden className="h-4 w-4" /> Settings
          </Link>
        </li>
      </ul>
    </nav>
  );
}

export function PortalSidebar({ isAdmin, footer }: { isAdmin: boolean; footer: React.ReactNode }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col bg-navy-900 px-4 py-6 lg:flex">
      <Link href="/dashboard" className="mb-8 px-2" aria-label="M2U Personality Buddy dashboard"><Logo onDark /></Link>
      <Links isAdmin={isAdmin} />
      <div className="mt-4">{footer}</div>
    </aside>
  );
}

export function PortalMobileNav({ isAdmin, footer }: { isAdmin: boolean; footer: React.ReactNode }) {
  const pathname = usePathname();
  // The menu is open only for the path it was opened on, so it closes itself on navigation.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const setOpen = (value: boolean) => setOpenAt(value ? pathname : null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenAt(null);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-white px-4 lg:hidden">
      <Link href="/dashboard" aria-label="M2U Personality Buddy dashboard"><Logo /></Link>
      <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-expanded={open} aria-controls="portal-drawer" className="grid h-10 w-10 place-items-center rounded-full hover:bg-mist">
        <Menu className="h-5 w-5" />
      </button>
      {open && (
        <div className="fixed inset-0 z-50">
          <button aria-label="Close menu" className="absolute inset-0 bg-navy-900/40" onClick={() => setOpen(false)} />
          <div id="portal-drawer" role="dialog" aria-modal="true" aria-label="Menu" className="absolute inset-y-0 left-0 flex w-72 flex-col bg-navy-900 px-4 py-5">
            <div className="mb-6 flex items-center justify-between px-2">
              <Logo onDark />
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="grid h-9 w-9 place-items-center rounded-full text-white hover:bg-white/10"><X className="h-5 w-5" /></button>
            </div>
            <Links isAdmin={isAdmin} onNavigate={() => setOpen(false)} />
            <div className="mt-4">{footer}</div>
          </div>
        </div>
      )}
    </div>
  );
}
