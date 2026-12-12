import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { UpgradePrompt } from "@/components/portal/upgrade-prompt";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody } from "@/components/ui/card";
import { getScenario } from "@/content/scenarios";
import { requireViewer } from "@/lib/auth/viewer";
import { hasTier } from "@/lib/entitlements";
import { ScenarioRunner } from "./scenario-runner";

export const metadata: Metadata = { title: "Scenario" };

export default async function ScenarioPage({ params }: PageProps<"/scenarios/[id]">) {
  const { id } = await params;
  const viewer = await requireViewer(`/scenarios/${id}`);
  const scenario = getScenario(id);
  if (!scenario) notFound();
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/scenarios" className="text-sm font-semibold text-teal-700 hover:underline">← Scenarios</Link>
      <Badge tone="navy" className="mt-4">{scenario.setting}</Badge>
      <h1 className="mt-2 text-3xl font-extrabold">{scenario.title}</h1>
      <Card className="mt-6">
        <CardBody className="sm:p-8">{hasTier(viewer.tier, scenario.minTier) ? <ScenarioRunner scenario={scenario} /> : <UpgradePrompt required={scenario.minTier} />}</CardBody>
      </Card>
      <p className="mt-4 text-xs text-slate-text">Scenarios are simplified and fictional. Real situations depend on the people and context involved.</p>
    </div>
  );
}
