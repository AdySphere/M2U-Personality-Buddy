import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { UpgradePrompt } from "@/components/portal/upgrade-prompt";
import { Card, CardBody } from "@/components/ui/card";
import { getTrack } from "@/content/interview";
import { getAIProvider } from "@/lib/ai";
import { requireViewer } from "@/lib/auth/viewer";
import { canUseInterviewTrack } from "@/lib/entitlements";
import { InterviewRunner } from "./interview-runner";

export const metadata: Metadata = { title: "Mock interview" };

export default async function TrackPage({ params }: PageProps<"/interview/[track]">) {
  const { track: trackId } = await params;
  const viewer = await requireViewer(`/interview/${trackId}`);
  const track = getTrack(trackId);
  if (!track) notFound();
  const allowed = canUseInterviewTrack(viewer.limits, track.id);
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/interview" className="text-sm font-semibold text-teal-700 hover:underline">← Interview Lab</Link>
      <h1 className="mt-4 text-3xl font-extrabold">{track.title}</h1>
      <p className="mt-1 text-slate-text">{track.summary} Take your time. You can skip questions.</p>
      <Card className="mt-6">
        <CardBody className="sm:p-8">
          {allowed ? <InterviewRunner trackId={track.id} questions={track.questions} aiAvailable={Boolean(getAIProvider())} /> : <UpgradePrompt required={track.minTier} />}
        </CardBody>
      </Card>
    </div>
  );
}
