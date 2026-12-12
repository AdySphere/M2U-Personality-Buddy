import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, CardBody } from "@/components/ui/card";
import { Hint, Input, Label, Select, Textarea } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { SubmitButton } from "@/components/ui/submit-button";
import { requireAdmin } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import type { Activity } from "@/lib/db/types";
import { saveActivityAction } from "../../actions";
import { AdminTitle } from "../../ui";

export const metadata = { title: "Edit activity" };

const TEMPLATE = { prompts: [{ id: "one", label: "Your first prompt" }] };

export default async function EditActivityPage({ params, searchParams }: PageProps<"/admin/activities/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  const db = await getDb();
  const isNew = id === "new";
  const activity: Partial<Activity> | null = isNew ? { kind: "reflection", min_tier: "explorer", duration_minutes: 10, is_published: false, sort_order: 99, content: TEMPLATE } : await db.first("activities", { eq: { id } });
  if (!activity) notFound();
  const worlds = await db.list("growth_worlds", { order: { column: "sort_order" } });
  return (
    <>
      <Link href="/admin/activities" className="text-sm font-semibold text-teal-700 hover:underline">← Activities</Link>
      <AdminTitle title={isNew ? "New activity" : `Edit: ${activity.title}`} />
      {sp.error === "content" && <Notice tone="error" className="mb-4">The content JSON doesn't match the selected type. Check the format below.</Notice>}
      <Card>
        <CardBody>
          <form action={saveActivityAction} className="grid gap-4 md:grid-cols-2">
            <input type="hidden" name="isNew" value={isNew ? "1" : "0"} />
            {!isNew && <input type="hidden" name="id" value={activity.id} />}
            <div className="md:col-span-2"><Label htmlFor="title">Title</Label><Input id="title" name="title" required defaultValue={activity.title} /></div>
            <div className="md:col-span-2"><Label htmlFor="summary">Summary</Label><Textarea id="summary" name="summary" rows={2} defaultValue={activity.summary} /></div>
            <div><Label htmlFor="world_id">World</Label><Select id="world_id" name="world_id" defaultValue={activity.world_id}>{worlds.map((w) => <option key={w.id} value={w.id}>{w.title}</option>)}</Select></div>
            <div><Label htmlFor="kind">Type</Label><Select id="kind" name="kind" defaultValue={activity.kind}><option value="reflection">Reflection</option><option value="select">Select + reflect</option><option value="tool">Link to tool</option></Select></div>
            <div><Label htmlFor="min_tier">Minimum plan</Label><Select id="min_tier" name="min_tier" defaultValue={activity.min_tier}><option value="explorer">Explorer (free)</option><option value="growth">Growth</option><option value="opportunity">Opportunity</option></Select></div>
            <div><Label htmlFor="duration_minutes">Duration (minutes)</Label><Input id="duration_minutes" name="duration_minutes" type="number" min={1} max={120} defaultValue={activity.duration_minutes} /></div>
            <div><Label htmlFor="sort_order">Order</Label><Input id="sort_order" name="sort_order" type="number" defaultValue={activity.sort_order} /></div>
            <label className="flex items-center gap-2 self-end text-sm"><input type="checkbox" name="is_published" defaultChecked={activity.is_published} className="h-4 w-4 accent-teal-700" /> Published</label>
            <div className="md:col-span-2">
              <Label htmlFor="content">Content (JSON)</Label>
              <Textarea id="content" name="content" rows={14} className="font-mono text-xs" defaultValue={JSON.stringify(activity.content, null, 2)} />
              <Hint>
                Reflection: {"{ intro?, prompts: [{ id, label, help? }] }"} · Select: {"{ intro?, instruction, options: [..], min, max, followUp: [{ id, label }] }"} · Tool: {"{ intro?, href: \"/practice\", cta }"}
              </Hint>
            </div>
            <div className="md:col-span-2"><SubmitButton>Save activity</SubmitButton></div>
          </form>
        </CardBody>
      </Card>
    </>
  );
}
