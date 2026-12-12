import { Card, CardBody } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { SubmitButton } from "@/components/ui/submit-button";
import { requireAdmin } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { saveWorldAction } from "../actions";
import { AdminTitle } from "../ui";

export const metadata = { title: "Growth worlds" };

export default async function AdminWorldsPage({ searchParams }: PageProps<"/admin/worlds">) {
  await requireAdmin();
  const sp = await searchParams;
  const worlds = await (await getDb()).list("growth_worlds", { order: { column: "sort_order" } });
  return (
    <>
      <AdminTitle title="Growth worlds">Edit how each world is presented. World identifiers are fixed.</AdminTitle>
      {sp.saved && <Notice tone="success" className="mb-4">World saved.</Notice>}
      <div className="space-y-5">
        {worlds.map((w) => (
          <Card key={w.id}>
            <CardBody>
              <form action={saveWorldAction} className="grid gap-4 md:grid-cols-2">
                <input type="hidden" name="id" value={w.id} />
                <h2 className="text-lg font-bold md:col-span-2">World {w.number}: {w.title}</h2>
                <div><Label htmlFor={`t-${w.id}`}>Title</Label><Input id={`t-${w.id}`} name="title" defaultValue={w.title} /></div>
                <div><Label htmlFor={`th-${w.id}`}>Theme</Label><Input id={`th-${w.id}`} name="theme" defaultValue={w.theme} /></div>
                <div className="md:col-span-2"><Label htmlFor={`tl-${w.id}`}>Tagline</Label><Input id={`tl-${w.id}`} name="tagline" defaultValue={w.tagline} /></div>
                <div className="md:col-span-2"><Label htmlFor={`d-${w.id}`}>Description</Label><Textarea id={`d-${w.id}`} name="description" rows={3} defaultValue={w.description} /></div>
                <div className="md:col-span-2"><Label htmlFor={`f-${w.id}`}>Focus areas (comma separated)</Label><Input id={`f-${w.id}`} name="focus" defaultValue={w.focus.join(", ")} /></div>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_published" defaultChecked={w.is_published} className="h-4 w-4 accent-teal-700" /> Published</label>
                <div className="md:col-span-2"><SubmitButton size="sm">Save</SubmitButton></div>
              </form>
            </CardBody>
          </Card>
        ))}
      </div>
    </>
  );
}
