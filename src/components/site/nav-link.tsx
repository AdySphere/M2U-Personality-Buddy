"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function NavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const active = pathname === href || pathname.startsWith(href + "/");
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className="rounded-full px-3.5 py-2 text-sm font-semibold text-slate-text transition hover:bg-mist hover:text-navy-900 aria-[current=page]:text-navy-900"
    >
      {children}
    </Link>
  );
}
