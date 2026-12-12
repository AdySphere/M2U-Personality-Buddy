import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { getAuthUser } from "@/lib/auth/session";
import { cn } from "@/lib/utils";
import { MobileNav } from "./mobile-nav";
import { PUBLIC_NAV } from "./nav-links";
import { NavLink } from "./nav-link";

export async function SiteHeader() {
  const signedIn = Boolean(await getAuthUser());
  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-white/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-6">
        <Link href="/" aria-label="M2U Personality Buddy home" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {PUBLIC_NAV.map((item) => (
              <li key={item.href}><NavLink href={item.href}>{item.label}</NavLink></li>
            ))}
          </ul>
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {signedIn ? (
            <Link href="/dashboard" className={cn(buttonVariants({ size: "sm" }))}>My dashboard</Link>
          ) : (
            <>
              <Link href="/sign-in" className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>Sign in</Link>
              <Link href="/sign-up" className={cn(buttonVariants({ size: "sm" }))}>Start Your Journey</Link>
            </>
          )}
        </div>
        <MobileNav signedIn={signedIn} />
      </div>
    </header>
  );
}
