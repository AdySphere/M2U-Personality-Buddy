import { Card, CardBody } from "@/components/ui/card";
import { Hint, Input, Label } from "@/components/ui/form";
import { Notice } from "@/components/ui/notice";
import { SubmitButton } from "@/components/ui/submit-button";
import { requireAdmin } from "@/lib/auth/viewer";
import { getCompanySettings } from "@/lib/settings";
import { installContentAction, saveCompanySettingsAction } from "../actions";
import { AdminTitle } from "../ui";

export const metadata = { title: "Platform settings" };

export default async function AdminSettingsPage({ searchParams }: PageProps<"/admin/settings">) {
  await requireAdmin("admin");
  const sp = await searchParams;
  const c = await getCompanySettings();
  return (
    <>
      <AdminTitle title="Platform settings" />
      {sp.saved && <Notice tone="success" className="mb-4">Settings saved.</Notice>}
      {sp.installed && <Notice tone="success" className="mb-4">Default content installed ({sp.installed} new items).</Notice>}
      <Card>
        <CardBody>
          <h2 className="text-lg font-bold">Company details</h2>
          <p className="mb-4 text-sm text-slate-text">Shown discreetly in the footer. Only add details that have been verified. Empty fields are hidden.</p>
          <form action={saveCompanySettingsAction} className="grid gap-4 md:grid-cols-2">
            <div><Label htmlFor="legalName">Legal name</Label><Input id="legalName" value={c.legalName} disabled readOnly /><Hint>Fixed as “AdySphere Co”.</Hint></div>
            <div><Label htmlFor="supportEmail">Support email</Label><Input id="supportEmail" name="supportEmail" type="email" defaultValue={c.supportEmail} /></div>
            <div className="md:col-span-2"><Label htmlFor="registeredAddress">Registered address (verified only)</Label><Input id="registeredAddress" name="registeredAddress" defaultValue={c.registeredAddress} /></div>
            <div><Label htmlFor="registrationNumber">Registration number (verified only)</Label><Input id="registrationNumber" name="registrationNumber" defaultValue={c.registrationNumber} /></div>
            <div><Label htmlFor="licenceDetails">Licence details (verified only)</Label><Input id="licenceDetails" name="licenceDetails" defaultValue={c.licenceDetails} /></div>
            <div className="md:col-span-2"><SubmitButton size="sm">Save company details</SubmitButton></div>
          </form>
        </CardBody>
      </Card>
      <Card className="mt-5">
        <CardBody>
          <h2 className="text-lg font-bold">Default content</h2>
          <p className="mb-4 text-sm text-slate-text">Installs the five worlds, activities, plans and categories that ship with M2U Personality Buddy. Existing items are kept unless you choose to overwrite them.</p>
          <form action={installContentAction} className="space-y-3">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="samples" className="h-4 w-4 accent-teal-700" /> Include labelled sample Perspectives (hidden in production)</label>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="overwrite" className="h-4 w-4 accent-teal-700" /> Overwrite existing items with the defaults</label>
            <SubmitButton size="sm" variant="outline" pendingLabel="Installing…">Install default content</SubmitButton>
          </form>
        </CardBody>
      </Card>
    </>
  );
}
