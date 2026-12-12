import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { Notice } from "@/components/ui/notice";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { getWorlds } from "@/lib/repos/content";
import { formatDate } from "@/lib/utils";
import { deleteJournalEntryAction } from "../actions";
import { JournalForm } from "../journal-form";

export const metadata: Metadata = { title: "Journal entry" };

export default async function JournalEntryPage({ params, searchParams }: PageProps<"/journal/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const viewer = await requireViewer(`/journal/${id}`);
  const db = await getDb();
  const entry = await db.first("journal_entries", { eq: { id, user_id: viewer.id } });
  if (!entry) notFound();
  const worlds = await getWorlds();
  const editing = sp.edit === "1";

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/journal" className="text-sm font-semibold text-teal-700 hover:underline">← Journal</Link>
      {sp.saved && <Notice tone="success" className="mt-4">Saved.</Notice>}
      <Card className="mt-6">
        <CardBody className="sm:p-8">
          {editing ? (
            <JournalForm entry={entry} worlds={worlds} />
          ) : (
            <article>
              <div className="flex flex-wrap items-center gap-2 text-sm text-slate-text">
                <time dateTime={entry.created_at}>{formatDate(entry.created_at, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</time>
                {entry.kind === "milestone" && <Badge tone="maroon">Milestone</Badge>}
                {entry.world_id && <Badge>{worlds.find((w) => w.id === entry.world_id)?.title}</Badge>}
              </div>
              <h1 className="mt-3 text-3xl font-extrabold">{entry.title || "Untitled"}</h1>
              <div className="mt-6 whitespace-pre-wrap text-lg leading-relaxed text-ink/85">{entry.body}</div>
              {entry.tags.length > 0 && <p className="mt-6 flex flex-wrap gap-2">{entry.tags.map((t) => <Badge key={t} tone="teal">#{t}</Badge>)}</p>}
              <div className="mt-8 flex flex-wrap gap-3 border-t border-line pt-6">
                <Link href={`/journal/${entry.id}?edit=1`} className="inline-flex h-9 items-center rounded-full border border-line px-4 text-sm font-semibold hover:bg-mist">Edit</Link>
                <form action={deleteJournalEntryAction}>
                  <input type="hidden" name="id" value={entry.id} />
                  <ConfirmSubmit title="Delete this entry?" description="This permanently deletes the entry. This can't be undone.">Delete entry</ConfirmSubmit>
                </form>
              </div>
            </article>
          )}
        </CardBody>
      </Card>
    </div>
  );
}
