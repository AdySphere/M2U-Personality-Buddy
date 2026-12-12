import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/portal/page-header";
import { Progress } from "@/components/ui/progress";
import { WorldIcon } from "@/components/worlds/world-meta";
import { requireViewer } from "@/lib/auth/viewer";
import { getActivities, getWorlds } from "@/lib/repos/content";
import { getProgress } from "@/lib/repos/progress";

export const metadata: Metadata = { title: "Growth worlds" };

export default async function WorldsPage() {
  const viewer = await requireViewer("/worlds");
  const [worlds, activities] = await Promise.all([getWorlds(), getActivities()]);
  const progress = await getProgress(viewer, worlds, activities);
  return (
    <>
      <PageHeader eyebrow="Growth worlds" title="Where would you like to go today?">Move between worlds freely. There's no required order.</PageHeader>
      <ul className="grid gap-4 md:grid-cols-2">
        {progress.perWorld.map(({ world, done, total }) => (
          <li key={world.id}>
            <Link href={`/worlds/${world.id}`} className="flex h-full gap-5 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-soft transition hover:shadow-lift">
              <WorldIcon worldId={world.id} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase tracking-widest text-slate-text">World {world.number}</p>
                <h2 className="mt-1 text-xl font-extrabold">{world.title}</h2>
                <p className="mt-1 text-sm text-slate-text">{world.tagline}</p>
                <Progress className="mt-4" value={done} max={total} label={`${world.title} progress`} />
                <p className="mt-1.5 text-xs text-slate-text">{done} of {total} explored</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
