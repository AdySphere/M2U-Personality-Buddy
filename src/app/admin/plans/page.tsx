import { Card, CardBody } from "@/components/ui/card";
import { Input, Label, Textarea } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { SubmitButton } from "@/components/ui/submit-button";
import { requireAdmin } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { limitsFor } from "@/lib/entitlements";
import { savePlanAction } from "../actions";
import { AdminTitle } from "../ui";

export const metadata = { title: "Plans" };

export default async function AdminPlansPage({ searchParams }: PageProps<"/admin/plans">) {
  await requireAdmin("admin");
  const sp = await searchParams;
  const plans = await (await getDb()).list("membership_plans", { order: { column: "sort_order" } });
  return (
    <>
      <AdminTitle title="Plans & entitlements">Prices are commercial hypotheses. Limits are enforced on the server. Leave a limit empty for unlimited.</AdminTitle>
      {sp.saved && <Notice tone="success" className="mb-4">Plan saved.</Notice>}
      <div className="space-y-5">
        {plans.map((p) => {
          const l = limitsFor(p.id, plans);
          return (
            <Card key={p.id}>
              <CardBody>
                <form action={savePlanAction} className="grid gap-4 md:grid-cols-2">
                  <input type="hidden" name="id" value={p.id} />
                  <h2 className="text-lg font-bold md:col-span-2">{p.name} <span className="text-sm font-normal text-slate-text">({p.id})</span></h2>
                  <div><Label htmlFor={`n-${p.id}`}>Name</Label><Input id={`n-${p.id}`} name="name" defaultValue={p.name} /></div>
                  <div><Label htmlFor={`t-${p.id}`}>Tagline</Label><Input id={`t-${p.id}`} name="tagline" defaultValue={p.tagline} /></div>
                  <div><Label htmlFor={`m-${p.id}`}>Monthly price (AED)</Label><Input id={`m-${p.id}`} name="monthly" type="number" min={0} defaultValue={p.monthly_price_aed} /></div>
                  <div><Label htmlFor={`a-${p.id}`}>Annual price (AED)</Label><Input id={`a-${p.id}`} name="annual" type="number" min={0} defaultValue={p.annual_price_aed} /></div>
                  <div className="md:col-span-2"><Label htmlFor={`f-${p.id}`}>Features (one per line)</Label><Textarea id={`f-${p.id}`} name="features" rows={5} defaultValue={p.features.join("\n")} /></div>
                  <div><Label htmlFor={`je-${p.id}`}>Journal entries</Label><Input id={`je-${p.id}`} name="journalEntries" type="number" min={0} defaultValue={l.journalEntries ?? ""} /></div>
                  <div><Label htmlFor={`ag-${p.id}`}>Active goals</Label><Input id={`ag-${p.id}`} name="activeGoals" type="number" min={0} defaultValue={l.activeGoals ?? ""} /></div>
                  <div><Label htmlFor={`sm-${p.id}`}>SORA messages / month</Label><Input id={`sm-${p.id}`} name="soraMessagesPerMonth" type="number" min={0} defaultValue={l.soraMessagesPerMonth} /></div>
                  <div><Label htmlFor={`it-${p.id}`}>Interview tracks (comma separated, or “all”)</Label><Input id={`it-${p.id}`} name="interviewTracks" defaultValue={l.interviewTracks === "all" ? "all" : l.interviewTracks.join(", ")} /></div>
                  <div><Label htmlFor={`pe-${p.id}`}>Practice exercises</Label><Input id={`pe-${p.id}`} name="practiceExercises" type="number" min={0} defaultValue={l.practiceExercises ?? ""} /></div>
                  <div className="flex flex-col justify-end gap-2">
                    <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="advancedInsights" defaultChecked={l.advancedInsights} className="h-4 w-4 accent-teal-700" /> Advanced insights</label>
                    <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="is_active" defaultChecked={p.is_active} className="h-4 w-4 accent-teal-700" /> Shown on membership page</label>
                  </div>
                  <div className="md:col-span-2"><SubmitButton size="sm">Save {p.name}</SubmitButton></div>
                </form>
              </CardBody>
            </Card>
          );
        })}
      </div>
    </>
  );
}
