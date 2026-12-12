import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { getCompanySettings } from "@/lib/settings";
import { CookieSettingsButton } from "./cookie-consent";

const columns = [
  { title: "M2U Personality Buddy", links: [["Explore", "/explore"], ["Our Story", "/story"], ["Perspectives", "/perspectives"], ["Membership", "/membership"]] },
  { title: "Support", links: [["Contact", "/contact"], ["Sign in", "/sign-in"], ["Create account", "/sign-up"]] },
  { title: "Legal", links: [["Privacy Policy", "/legal/privacy"], ["Terms of Use", "/legal/terms"], ["Cookie Policy", "/legal/cookies"], ["AI Use Disclaimer", "/legal/ai-disclaimer"], ["Community Guidelines", "/legal/community"]] },
] as const;

export async function SiteFooter() {
  const company = await getCompanySettings();
  return (
    <footer className="bg-navy-900 text-white/75">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs">
          <Logo onDark />
          <p className="mt-4 text-sm leading-relaxed">The Art of Becoming. A personal growth space for ambitious young adults, aged 18 and over.</p>
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h2 className="text-sm font-bold text-white">{col.title}</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {col.links.map(([label, href]) => (
                <li key={href}><Link href={href} className="hover:text-white hover:underline">{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-3 py-6 text-xs text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p>M2U Personality Buddy is operated by {company.legalName}.</p>
            {company.registeredAddress && <p>{company.registeredAddress}</p>}
            {company.registrationNumber && <p>Registration: {company.registrationNumber}</p>}
            {company.supportEmail && <p>Support: <a className="underline" href={`mailto:${company.supportEmail}`}>{company.supportEmail}</a></p>}
          </div>
          <div className="flex items-center gap-4">
            <CookieSettingsButton />
            <span>© {new Date().getFullYear()} M2U Personality Buddy</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
