"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PUBLIC_NAV } from "./nav-links";

export function MobileNav({ signedIn }: { signedIn: boolean }) {
  const pathname = usePathname();
  // The menu is open only for the path it was opened on, so it closes itself on navigation.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const setOpen = (value: boolean) => setOpenAt(value ? pathname : null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenAt(null);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
        className="grid h-10 w-10 place-items-center rounded-full text-navy-900 hover:bg-mist"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto border-t border-line bg-white px-5 py-6 animate-rise">
          <nav aria-label="Mobile">
            <ul className="space-y-1">
              {PUBLIC_NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={pathname === item.href ? "page" : undefined}
                    className="block rounded-xl px-3 py-3 text-lg font-semibold text-navy-900 hover:bg-mist aria-[current=page]:text-teal-700"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li><Link href="/contact" className="block rounded-xl px-3 py-3 text-lg font-semibold text-navy-900 hover:bg-mist">Contact</Link></li>
            </ul>
          </nav>
          <div className="mt-6 grid gap-3">
            {signedIn ? (
              <Link href="/dashboard" className={cn(buttonVariants({ size: "lg" }))}>Go to my dashboard</Link>
            ) : (
              <>
                <Link href="/sign-up" className={cn(buttonVariants({ size: "lg" }))}>Start Your Journey</Link>
                <Link href="/sign-in" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>Sign in</Link>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
