import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { DemoBanner } from "@/components/site/demo-banner";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <DemoBanner />
      <div className="grid flex-1 lg:grid-cols-[1fr_1.1fr]">
        <aside className="relative hidden overflow-hidden bg-navy-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <Link href="/" aria-label="M2U Personality Buddy home">
            <Logo onDark />
          </Link>
          <div aria-hidden className="pointer-events-none absolute -right-40 top-1/4 h-[34rem] w-[34rem] rounded-full border border-white/10">
            <div className="absolute inset-12 rounded-full border border-teal-500/30" />
            <div className="absolute inset-28 rounded-full bg-gradient-to-br from-teal-700/40 to-maroon-800/40 blur-2xl" />
          </div>
          <div className="relative max-w-md">
            <p className="eyebrow !text-teal-500">The Art of Becoming</p>
            <p className="mt-4 text-3xl font-bold leading-tight text-white">Your journey starts with you.</p>
            <p className="mt-4 text-white/70">
              A private space to explore, practise, reflect and grow. There is no fixed path. Start wherever you are.
            </p>
          </div>
          <p className="relative text-xs text-white/50">For adults aged 18 and over.</p>
        </aside>
        <main id="main" className="flex items-center justify-center px-5 py-12 sm:px-10">
          <div className="w-full max-w-md">
            <Link href="/" className="mb-10 inline-block lg:hidden" aria-label="M2U Personality Buddy home">
              <Logo />
            </Link>
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
