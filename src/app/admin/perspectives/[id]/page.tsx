import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, CardBody } from "@/components/ui/card";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { Hint, Input, Label, Select, Textarea } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { SubmitButton } from "@/components/ui/submit-button";
import { requireAdmin } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import type { Perspective } from "@/lib/db/types";
import { deletePerspectiveAction, savePerspectiveAction } from "../../actions";
import { AdminTitle } from "../../ui";

export const metadata = { title: "Edit perspective" };

export default async function EditPerspectivePage({ params, searchParams }: PageProps<"/admin/perspectives/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  const db = await getDb();
  const isNew = id === "new";
  const p: Partial<Perspective> | null = isNew ? { kind: "article", status: "draft" } : await db.first("perspectives", { eq: { id } });
  if (!p) notFound();
  const categories = await db.list("content_categories", { order: { column: "name" } });
  return (
    <>
      <Link href="/admin/perspectives" className="text-sm font-semibold text-teal-700 hover:underline">← Perspectives</Link>
      <AdminTitle title={isNew ? "New perspective" : `Edit: ${p.title}`} />
      {sp.error === "consent" && <Notice tone="error" className="mb-4">A named contributor's piece can only be published after their consent is recorded.</Notice>}
      {sp.error === "media" && <Notice tone="error" className="mb-4">Media links must start with https://</Notice>}
      <Card>
        <CardBody>
          <form action={savePerspectiveAction} className="grid gap-4 md:grid-cols-2">
            {!isNew && <input type="hidden" name="id" value={p.id} />}
            <div className="md:col-span-2"><Label htmlFor="title">Title</Label><Input id="title" name="title" required defaultValue={p.title} /></div>
            <div><Label htmlFor="kind">Type</Label><Select id="kind" name="kind" defaultValue={p.kind}><option value="article">Article</option><option value="story">Personal story</option><option value="interview">Interview</option><option value="conversation">Recorded conversation</option></Select></div>
            <div><Label htmlFor="category_id">Category</Label><Select id="category_id" name="category_id" defaultValue={p.category_id ?? ""}><option value="">None</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></div>
            <div className="md:col-span-2"><Label htmlFor="summary">Summary</Label><Textarea id="summary" name="summary" rows={2} defaultValue={p.summary} /></div>
            <div className="md:col-span-2"><Label htmlFor="body">Body</Label><Textarea id="body" name="body" rows={14} defaultValue={p.body} /><Hint>Separate paragraphs with a blank line.</Hint></div>
            <div><Label htmlFor="contributor_name">Contributor name (optional)</Label><Input id="contributor_name" name="contributor_name" defaultValue={p.contributor_name ?? ""} /></div>
            <div><Label htmlFor="contributor_role">Contributor role (optional)</Label><Input id="contributor_role" name="contributor_role" defaultValue={p.contributor_role ?? ""} /></div>
            <div className="md:col-span-2"><Label htmlFor="media_url">Recording or video link (https, optional)</Label><Input id="media_url" name="media_url" type="url" defaultValue={p.media_url ?? ""} /></div>
            <label className="flex items-start gap-2 text-sm md:col-span-2"><input type="checkbox" name="contributor_consent" defaultChecked={p.contributor_consent} className="mt-0.5 h-4 w-4 accent-teal-700" /> The contributor has given written consent to publish this content with their name and role.</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_sample" defaultChecked={p.is_sample} className="h-4 w-4 accent-teal-700" /> Sample content (hidden in production)</label>
            <div><Label htmlFor="status">Status</Label><Select id="status" name="status" defaultValue={p.status}><option value="draft">Draft</option><option value="published">Published</option></Select></div>
            <div className="md:col-span-2"><SubmitButton>Save</SubmitButton></div>
          </form>
          {!isNew && (
            <form action={deletePerspectiveAction} className="mt-6 border-t border-line pt-4">
              <input type="hidden" name="id" value={p.id} />
              <ConfirmSubmit title="Delete this perspective?" description="It will be removed from the site permanently.">Delete</ConfirmSubmit>
            </form>
          )}
        </CardBody>
      </Card>
    </>
  );
}
