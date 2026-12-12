import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/portal/page-header";
import { Card, CardBody } from "@/components/ui/card";
import { requireViewer } from "@/lib/auth/viewer";
import { getWorlds } from "@/lib/repos/content";
import { GoalForm } from "./goal-form";

export const metadata: Metadata = { title: "New goal" };

export default async function NewGoalPage() {
  await requireViewer("/goals/new");
  const worlds = await getWorlds();
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/goals" className="text-sm font-semibold text-teal-700 hover:underline">← Goals</Link>
      <PageHeader eyebrow="Opportunity Planner" title="Turn an ambition into steps" className="mt-4">
        Define what you want, why it matters, and the first few things you can do.
      </PageHeader>
      <Card><CardBody className="sm:p-8"><GoalForm worlds={worlds} /></CardBody></Card>
    </div>
  );
}
