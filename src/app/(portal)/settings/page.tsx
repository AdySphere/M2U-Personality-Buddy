import type { Metadata } from "next";
import Link from "next/link";
import { Download } from "lucide-react";
import { PageHeader } from "@/components/portal/page-header";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { Notice } from "@/components/ui/notice";
import { TIER_LABEL } from "@/content/plans";
import { requireViewer } from "@/lib/auth/viewer";
import { cn } from "@/lib/utils";
import { OnboardingFlow } from "../../onboarding/onboarding-flow";
import { deleteSoraHistoryAction } from "./actions";
import { DeleteAccountForm, PreferencesForm, ProfileForm } from "./settings-forms";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: PageProps<"/settings">) {
  const viewer = await requireViewer("/settings");
  const sp = await searchParams;
  const p = viewer.profile;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Settings" />
      {sp.saved && <Notice tone="success">Your answers have been updated.</Notice>}
      {sp.sora_deleted && <Notice tone="success">Your SORA history has been deleted.</Notice>}
      <Card><CardBody><h2 className="mb-4 text-lg font-bold">Profile</h2><ProfileForm displayName={p.display_name ?? ""} email={viewer.email} /></CardBody></Card>
      <Card>
        <CardBody className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold">Membership</h2>
            <p className="text-sm text-slate-text">You're on {TIER_LABEL[viewer.tier]}.</p>
          </div>
          <Link href="/settings/membership" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>Manage membership</Link>
        </CardBody>
      </Card>
      <Card>
        <CardBody>
          <h2 className="text-lg font-bold">What you're working on</h2>
          <p className="mb-4 text-sm text-slate-text">Change your onboarding answers at any time. They're used only to personalise suggestions.</p>
          <OnboardingFlow mode="settings" initial={{ focus: p.focus_areas, opps: p.opportunities, conf: p.confidence_areas }} />
        </CardBody>
      </Card>
      <Card id="preferences"><CardBody><h2 className="mb-4 text-lg font-bold">Preferences</h2><PreferencesForm soraSave={viewer.preferences.sora_save_history} emails={viewer.preferences.product_emails} soraPersonality={viewer.preferences.sora_use_personality ?? false} /></CardBody></Card>
      <Card>
        <CardBody className="space-y-5">
          <h2 className="text-lg font-bold">Privacy and data</h2>
          <div>
            <p className="font-semibold text-navy-900">Download your data</p>
            <p className="text-sm text-slate-text">A JSON file with your profile, journal, goals, check-ins, practice and SORA history.</p>
            <a href="/api/account/export" className={cn(buttonVariants({ variant: "outline", size: "sm" }), "mt-3")}><Download aria-hidden className="h-4 w-4" /> Export my data</a>
          </div>
          <div>
            <p className="font-semibold text-navy-900">SORA history</p>
            <form action={deleteSoraHistoryAction} className="mt-2">
              <ConfirmSubmit title="Delete all SORA history?" description="All saved SORA conversations will be permanently deleted." confirmLabel="Delete history">Delete SORA history</ConfirmSubmit>
            </form>
          </div>
          <div>
            <p className="font-semibold text-navy-900">Analytics</p>
            <p className="text-sm text-slate-text">Use “Cookie settings” in the site footer to change your analytics choice.</p>
          </div>
        </CardBody>
      </Card>
      <Card className="border-maroon-800/30">
        <CardBody>
          <h2 className="text-lg font-bold text-maroon-800">Delete account</h2>
          <p className="mb-4 text-sm text-slate-text">This permanently deletes your account and everything you've created. It can't be undone.</p>
          <DeleteAccountForm />
        </CardBody>
      </Card>
    </div>
  );
}
