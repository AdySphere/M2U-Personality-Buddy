import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, Lock, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { WorldIcon } from "@/components/worlds/world-meta";
import { TIER_LABEL } from "@/content/plans";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { hasTier } from "@/lib/entitlements";
import { getActivities, getWorld } from "@/lib/repos/content";
import { cn } from "@/lib/utils";

export async function generateMetadata({ params }: PageProps<"/worlds/[world]">): Promise<Metadata> {
  const w = await getWorld((await params).world);
  return { title: w?.title ?? "World" };
}

export default async function WorldPage({ params }: PageProps<"/worlds/[world]">) {
  const { world: worldId } = await params;
  const viewer = await requireViewer(`/worlds/${worldId}`);
  const world = await getWorld(worldId);
  if (!world) notFound();
  const db = await getDb();
  const [activities, completions] = await Promise.all([
    getActivities(world.id),
    db.list("activity_completions", { eq: { user_id: viewer.id, world_id: world.id } }),
  ]);
  const doneIds = new Set(completions.map((c) => c.activity_id));

  return (
    <>
      <Link href="/worlds" className="text-sm font-semibold text-teal-700 hover:underline">← All worlds</Link>
      <div className="mt-5 flex flex-wrap items-start gap-5">
        <WorldIcon worldId={world.id} size="lg" />
        <div className="max-w-2xl flex-1">
          <p className="eyebrow">World {world.number} · {world.theme}</p>
          <h1 className="mt-1 text-3xl font-extrabold sm:text-4xl">{world.title}</h1>
          <p className="mt-2 text-slate-text">{world.description}</p>
        </div>
        <Link href={`/sora?context=${world.id}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
          <MessageCircle aria-hidden className="h-4 w-4" /> Explore with SORA
        </Link>
      </div>
      <ul className="mt-8 grid gap-3 md:grid-cols-2">
        {activities.map((a) => {
          const locked = !hasTier(viewer.tier, a.min_tier);
          const done = doneIds.has(a.id);
          return (
            <li key={a.id}>
              <Link href={`/worlds/${world.id}/${a.id}`} className="flex h-full flex-col rounded-2xl border border-line bg-white p-5 shadow-soft transition hover:shadow-lift">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={a.kind === "tool" ? "teal" : "neutral"}>{a.kind === "tool" ? "Interactive tool" : a.kind === "select" ? "Exercise" : "Reflection"}</Badge>
                  {done ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700"><CheckCircle2 aria-hidden className="h-3.5 w-3.5" /> Done</span>
                  ) : locked ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-maroon-800"><Lock aria-hidden className="h-3 w-3" /> {TIER_LABEL[a.min_tier]}</span>
                  ) : null}
                </div>
                <h2 className="mt-3 font-bold text-navy-900">{a.title}</h2>
                <p className="mt-1 flex-1 text-sm text-slate-text">{a.summary}</p>
                <p className="mt-3 inline-flex items-center gap-1 text-xs text-slate-text"><Clock aria-hidden className="h-3 w-3" /> {a.duration_minutes} min</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
