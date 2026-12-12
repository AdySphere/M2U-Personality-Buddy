import type { Metadata } from "next";
import { PageHeader } from "@/components/portal/page-header";
import { requireViewer } from "@/lib/auth/viewer";
import { Questionnaire } from "./questionnaire";

export const metadata: Metadata = { title: "Take a snapshot · Discover yourself" };

export default async function TakeSnapshotPage() {
  await requireViewer("/discover/take");
  return (
    <>
      <PageHeader eyebrow="Discover yourself" title="Take a snapshot">
        Read each statement and choose how accurately it describes you as you generally are now, not as you wish to be.
        There are no right or wrong answers, and no answer is better than another.
      </PageHeader>
      <Questionnaire />
    </>
  );
}
