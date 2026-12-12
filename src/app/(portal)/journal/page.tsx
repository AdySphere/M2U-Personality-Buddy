import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Plus, Star } from "lucide-react";
import { PageHeader } from "@/components/portal/page-header";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { getWorlds } from "@/lib/repos/content";
import { cn, excerpt, formatDate } from "@/lib/utils";

export const metadata: Metadata = { title: "Journal" };

export default async function JournalPage({ searchParams }: PageProps<"/journal">) {
  const viewer = await requireViewer("/journal");
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase().slice(0, 100) : "";
  const kind = sp.kind === "milestone" || sp.kind === "reflection" ? sp.kind : "";
  const world = typeof sp.world === "string" ? sp.world : "";
  const db = await getDb();
  const [all, worlds] = await Promise.all([
    db.list("journal_entries", { eq: { user_id: viewer.id }, order: { column: "created_at", ascending: false } }),
    getWorlds(),
  ]);
  const entries = all.filter(
    (e) => (!kind || e.kind === kind) && (!world || e.world_id === world) && (!q || `${e.title} ${e.body} ${e.tags.join(" ")}`.toLowerCase().includes(q)),
  );
  const limit = viewer.limits.journalEntries;

  return (
    <>
      <PageHeader eyebrow="Personal growth journal" title="Your journal" actions={<Link href="/journal/new" className={cn(buttonVariants())}><Plus aria-hidden className="h-4 w-4" /> New entry</Link>}>
        Reflections and milestones, private to you.{limit !== null && ` ${all.length} of ${limit} entries used on your plan.`}
      </PageHeader>
      {sp.deleted && <Notice tone="success" className="mb-6">Entry deleted.</Notice>}
      {all.length > 0 && (
        <form className="mb-6 grid gap-3 rounded-2xl border border-line bg-white p-4 sm:grid-cols-[1fr_auto_auto_auto]" role="search">
          <label className="sr-only" htmlFor="q">Search entries</label>
          <Input id="q" name="q" placeholder="Search your entries" defaultValue={q} />
          <label className="sr-only" htmlFor="kind">Type</label>
          <Select id="kind" name="kind" defaultValue={kind}>
            <option value="">All types</option>
            <option value="reflection">Reflections</option>
            <option value="milestone">Milestones</option>
          </Select>
          <label className="sr-only" htmlFor="world">World</label>
          <Select id="world" name="world" defaultValue={world}>
            <option value="">All worlds</option>
            {worlds.map((w) => <option key={w.id} value={w.id}>{w.title}</option>)}
          </Select>
          <button className={cn(buttonVariants({ variant: "outline" }))}>Filter</button>
        </form>
      )}
      {entries.length === 0 ? (
        <EmptyState icon={BookOpen} title={all.length ? "No entries match" : "Your journal is ready"} action={!all.length && <Link href="/journal/new" className={cn(buttonVariants())}>Write your first entry</Link>}>
          {all.length ? "Try a different search or filter." : "Write about a moment, a thought or a small win. Only you can see it."}
        </EmptyState>
      ) : (
        <ul className="grid gap-3">
          {entries.map((e) => (
            <li key={e.id}>
              <Link href={`/journal/${e.id}`} className="block rounded-2xl border border-line bg-white p-5 shadow-soft transition hover:shadow-lift">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-text">
                  <span>{formatDate(e.created_at)}</span>
                  {e.kind === "milestone" && <Badge tone="maroon"><Star aria-hidden className="h-3 w-3" /> Milestone</Badge>}
                  {e.world_id && <Badge>{worlds.find((w) => w.id === e.world_id)?.title}</Badge>}
                  {e.tags.map((t) => <Badge key={t} tone="teal">#{t}</Badge>)}
                </div>
                <h2 className="mt-2 font-bold text-navy-900">{e.title || "Untitled"}</h2>
                <p className="mt-1 text-sm text-slate-text">{excerpt(e.body, 200)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
