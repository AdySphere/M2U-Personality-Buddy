import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock } from "lucide-react";
import { UpgradePrompt } from "@/components/portal/upgrade-prompt";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { WorldIcon } from "@/components/worlds/world-meta";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import type { ReflectionContent, SelectContent, ToolContent } from "@/lib/db/types";
import { hasTier } from "@/lib/entitlements";
import { getActivity, getWorld } from "@/lib/repos/content";
import { cn, formatDate } from "@/lib/utils";
import { ActivityRunner } from "./activity-runner";

export async function generateMetadata({ params }: PageProps<"/worlds/[world]/[activity]">): Promise<Metadata> {
  const a = await getActivity((await params).activity);
  return { title: a?.title ?? "Activity" };
}

export default async function ActivityPage({ params }: PageProps<"/worlds/[world]/[activity]">) {
  const { world: worldId, activity: activityId } = await params;
  const viewer = await requireViewer(`/worlds/${worldId}/${activityId}`);
  const [world, activity] = await Promise.all([getWorld(worldId), getActivity(activityId)]);
  if (!world || !activity || activity.world_id !== world.id) notFound();
  const allowed = hasTier(viewer.tier, activity.min_tier);
  const db = await getDb();
  const history = allowed
    ? await db.list("activity_completions", { eq: { user_id: viewer.id, activity_id: activity.id }, order: { column: "created_at", ascending: false }, limit: 5 })
    : [];
  const prompts =
    activity.kind === "select" ? (activity.content as SelectContent).followUp : activity.kind === "reflection" ? (activity.content as ReflectionContent).prompts : [];

  return (
    <div className="mx-auto max-w-3xl">
      <Link href={`/worlds/${world.id}`} className="text-sm font-semibold text-teal-700 hover:underline">← {world.title}</Link>
      <div className="mt-5 flex items-start gap-4">
        <WorldIcon worldId={world.id} />
        <div>
          <h1 className="text-3xl font-extrabold">{activity.title}</h1>
          <p className="mt-1 inline-flex items-center gap-1 text-sm text-slate-text"><Clock aria-hidden className="h-3.5 w-3.5" /> About {activity.duration_minutes} minutes</p>
        </div>
      </div>
      <p className="mt-4 text-lg text-slate-text">{activity.summary}</p>

      <Card className="mt-8">
        <CardBody className="sm:p-8">
          {!allowed ? (
            <UpgradePrompt required={activity.min_tier} />
          ) : activity.kind === "tool" ? (
            <div>
              {(activity.content as ToolContent).intro && <p className="text-slate-text">{(activity.content as ToolContent).intro}</p>}
              <Link href={(activity.content as ToolContent).href} className={cn(buttonVariants({ size: "lg" }), "mt-4")}>
                {(activity.content as ToolContent).cta} <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              {(activity.content as ReflectionContent).intro && <p className="mb-6 rounded-2xl bg-mist p-4 text-sm text-slate-text">{(activity.content as ReflectionContent).intro}</p>}
              <ActivityRunner activityId={activity.id} worldId={world.id} kind={activity.kind} content={activity.content as ReflectionContent | SelectContent} />
            </>
          )}
        </CardBody>
      </Card>

      {history.length > 0 && (
        <section aria-labelledby="history" className="mt-10">
          <h2 id="history" className="text-lg font-bold">Your previous responses</h2>
          <ul className="mt-4 space-y-3">
            {history.map((h) => (
              <li key={h.id}>
                <details className="rounded-2xl border border-line bg-white p-4">
                  <summary className="cursor-pointer text-sm font-semibold text-navy-900">{formatDate(h.created_at, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}</summary>
                  <dl className="mt-3 space-y-3 text-sm">
                    {Array.isArray(h.responses.selected) && (
                      <div><dt className="font-semibold">Chosen</dt><dd className="text-slate-text">{h.responses.selected.join(", ")}</dd></div>
                    )}
                    {prompts.filter((p) => h.responses[p.id]).map((p) => (
                      <div key={p.id}><dt className="font-semibold">{p.label}</dt><dd className="whitespace-pre-wrap text-slate-text">{h.responses[p.id] as string}</dd></div>
                    ))}
                  </dl>
                </details>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
