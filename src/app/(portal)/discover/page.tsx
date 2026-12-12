import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FingerprintPattern, Lock } from "lucide-react";
import { PageHeader } from "@/components/portal/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { CONTEXTS, DIMENSIONS, INSTRUMENT } from "@/content/personality";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { cn, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Discover yourself" };

export default async function DiscoverPage({ searchParams }: PageProps<"/discover">) {
  const viewer = await requireViewer("/discover");
  const sp = await searchParams;
  const db = await getDb();
  const snapshots = await db.list("personality_snapshots", { eq: { user_id: viewer.id }, order: { column: "created_at", ascending: false } });

  return (
    <>
      <PageHeader
        eyebrow="Know yourself"
        title="Discover yourself"
        actions={<Link href="/discover/take" className={cn(buttonVariants())}>{snapshots.length ? "Take a new snapshot" : "Start"} <ArrowRight aria-hidden className="h-4 w-4" /></Link>}
      >
        A reflection tool based on well-researched personality dimensions. It describes tendencies, not types, and
        everything it says is yours to accept, edit or set aside.
      </PageHeader>

      {sp.deleted && <Notice tone="success" className="mb-6">Snapshot deleted.</Notice>}

      <div className="mb-8 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardBody className="space-y-3 text-sm leading-relaxed">
            <h2 className="text-lg font-bold">What this can tell you</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>Where you tend to sit right now on five broad dimensions: {DIMENSIONS.map((d) => d.label.toLowerCase()).join(", ")}.</li>
              <li>Strengths at both ends of each scale, and the trade-offs that come with them.</li>
              <li>Small, optional exercises for confidence, communication and adaptability.</li>
            </ul>
            <h2 className="pt-2 text-lg font-bold">What it can't tell you</h2>
            <ul className="list-disc space-y-1 pl-5">
              <li>It isn't a diagnosis or a clinical assessment, and it isn't for hiring or selection.</li>
              <li>It doesn't put you in a type or box. Results are a snapshot, and they can change over time.</li>
              <li>It doesn't compare you with other people. Scores reflect your position on each scale.</li>
            </ul>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="space-y-3 text-sm leading-relaxed">
            <h2 className="flex items-center gap-2 text-lg font-bold"><Lock aria-hidden className="h-4 w-4 text-teal-700" /> Private by default</h2>
            <p>Your answers and snapshots are visible only to you. You can edit any description, hide any insight, or delete a snapshot at any time, and they're included in your data export.</p>
            <p>
              SORA doesn&apos;t see your snapshots unless you turn that on in{" "}
              <Link href="/settings#preferences" className="font-semibold text-teal-700 underline-offset-2 hover:underline">Settings</Link>.
            </p>
            <p className="text-slate-text">50 short statements, about 8 to 10 minutes. You can take it again whenever you like, for example in a new role or after a move.</p>
            <p className="text-xs text-slate-text">Questions: {INSTRUMENT.source}.</p>
          </CardBody>
        </Card>
      </div>

      <h2 className="mb-4 text-xl font-bold">Your snapshots</h2>
      {snapshots.length === 0 ? (
        <EmptyState icon={FingerprintPattern} title="No snapshots yet" action={<Link href="/discover/take" className={cn(buttonVariants())}>Take your first snapshot</Link>}>
          Each snapshot is dated, so you can look back and see how things shift as your life changes.
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {snapshots.map((s, i) => (
            <li key={s.id}>
              <Link href={`/discover/${s.id}`} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white p-4 transition hover:border-navy-900/30 hover:shadow-soft">
                <div>
                  <p className="font-semibold text-navy-900">Snapshot from {formatDate(s.created_at)}</p>
                  <p className="text-sm text-slate-text">{CONTEXTS.find((c) => c.id === s.context)?.label ?? "In general"}</p>
                </div>
                <div className="flex items-center gap-2">
                  {i === 0 && <Badge tone="teal">Latest</Badge>}
                  <ArrowRight aria-hidden className="h-4 w-4 text-slate-text" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
