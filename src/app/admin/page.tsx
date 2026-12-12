import Link from "next/link";
import { Notice } from "@/components/ui/notice";
import { getAIProvider } from "@/lib/ai";
import { requireAdmin } from "@/lib/auth/viewer";
import { isDemoMode } from "@/lib/config";
import { getPaymentProvider } from "@/lib/payments/providers";
import { getPlatformStats } from "@/lib/repos/admin-stats";
import { AdminTitle } from "./ui";

export default async function AdminOverview() {
  await requireAdmin();
  const s = await getPlatformStats();
  const tiles: [string, number, string?][] = [
    ["Members", s.users],
    ["Active in last 7 days", s.activeLast7Days],
    ["New in last 30 days", s.newLast30Days],
    ["Completed onboarding", s.onboarded],
    ["Activities completed", s.activityCompletions],
    ["Journal entries", s.journalEntries],
    ["Goals created", s.goals],
    ["Interview sessions", s.interviewSessions],
    ["Speaking practice sessions", s.practiceSessions],
    ["Scenarios explored", s.scenarioSessions],
    ["SORA messages this month", s.soraMessagesThisMonth],
    ["New contact messages", s.newContactMessages, "/admin/messages"],
  ];
  return (
    <>
      <AdminTitle title="Overview">Aggregate counts only. Admins can't read members' private reflections or conversations.</AdminTitle>
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        <Status label="Data" value={isDemoMode ? "Demo store (local)" : "Supabase"} warn={isDemoMode} />
        <Status label="SORA / AI" value={getAIProvider() ? "Configured" : "Not configured"} warn={!getAIProvider()} />
        <Status label="Payments" value={getPaymentProvider().name === "disabled" ? "Disabled" : `${getPaymentProvider().name} (test)`} />
      </div>
      <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map(([label, value, href]) => (
          <div key={label} className="rounded-2xl border border-line bg-white p-4">
            <dt className="text-xs font-semibold text-slate-text">{href ? <Link href={href} className="underline">{label}</Link> : label}</dt>
            <dd className="mt-1 text-2xl font-extrabold text-navy-900">{value.toLocaleString("en-GB")}</dd>
          </div>
        ))}
      </dl>
      <h2 className="mb-3 mt-8 text-lg font-bold">Members by plan</h2>
      <dl className="grid gap-3 sm:grid-cols-3">
        {Object.entries(s.planCounts).map(([plan, n]) => (
          <div key={plan} className="rounded-2xl border border-line bg-white p-4"><dt className="text-xs font-semibold capitalize text-slate-text">{plan}</dt><dd className="mt-1 text-2xl font-extrabold">{n}</dd></div>
        ))}
      </dl>
      <Notice className="mt-8" title="Product analytics">
        Detailed product analytics (funnels, retention) live in PostHog when <code>NEXT_PUBLIC_POSTHOG_KEY</code> is set, and only for visitors who opted in.
      </Notice>
    </>
  );
}

function Status({ label, value, warn }: { label: string; value: string; warn?: boolean }) {
  return (
    <div className={`rounded-2xl border p-4 ${warn ? "border-amber-300 bg-amber-50" : "border-line bg-white"}`}>
      <p className="text-xs font-semibold text-slate-text">{label}</p>
      <p className="mt-1 font-bold text-navy-900">{value}</p>
    </div>
  );
}
