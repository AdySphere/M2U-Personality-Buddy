import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Lock } from "lucide-react";
import { PageHeader } from "@/components/portal/page-header";
import { Badge } from "@/components/ui/badge";
import { TIER_LABEL } from "@/content/plans";
import { SCENARIOS } from "@/content/scenarios";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { hasTier } from "@/lib/entitlements";

export const metadata: Metadata = { title: "Cultural Scenario Simulator" };

export default async function ScenariosPage() {
  const viewer = await requireViewer("/scenarios");
  const db = await getDb();
  const done = new Set((await db.list("scenario_sessions", { eq: { user_id: viewer.id } })).map((s) => s.scenario_id));
  return (
    <>
      <PageHeader eyebrow="Navigate Your World" title="Cultural Scenario Simulator">
        Step into everyday situations, choose how you'd respond and explore how different approaches might play out. There are no wrong answers, only perspectives.
      </PageHeader>
      <ul className="grid gap-4 md:grid-cols-2">
        {SCENARIOS.map((s) => (
          <li key={s.id}>
            <Link href={`/scenarios/${s.id}`} className="flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-soft transition hover:shadow-lift">
              <div className="flex items-center justify-between">
                <Badge tone="navy">{s.setting}</Badge>
                {done.has(s.id) ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700"><CheckCircle2 aria-hidden className="h-3.5 w-3.5" /> Explored</span>
                ) : !hasTier(viewer.tier, s.minTier) ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-maroon-800"><Lock aria-hidden className="h-3 w-3" /> {TIER_LABEL[s.minTier]}</span>
                ) : null}
              </div>
              <h2 className="mt-4 text-xl font-extrabold">{s.title}</h2>
              <p className="mt-1 text-sm text-slate-text">{s.summary}</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
