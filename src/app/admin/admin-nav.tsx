"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS: { href: string; label: string; adminOnly?: boolean }[] = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/users", label: "Users", adminOnly: true },
  { href: "/admin/plans", label: "Plans & entitlements", adminOnly: true },
  { href: "/admin/subscriptions", label: "Subscription events", adminOnly: true },
  { href: "/admin/worlds", label: "Growth worlds" },
  { href: "/admin/activities", label: "Activities" },
  { href: "/admin/perspectives", label: "Perspectives" },
  { href: "/admin/messages", label: "Contact messages" },
  { href: "/admin/settings", label: "Platform settings", adminOnly: true },
  { href: "/admin/audit", label: "Audit log", adminOnly: true },
];

export function AdminNav({ role }: { role: "admin" | "editor" }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin">
      <ul className="flex gap-1 overflow-x-auto lg:flex-col">
        {ITEMS.filter((i) => role === "admin" || !i.adminOnly).map((i) => {
          const active = i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href);
          return (
            <li key={i.href}>
              <Link href={i.href} aria-current={active ? "page" : undefined} className="block whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold text-slate-text hover:bg-white hover:text-navy-900 aria-[current=page]:bg-white aria-[current=page]:text-navy-900 aria-[current=page]:shadow-soft">
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
