import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, CardBody } from "@/components/ui/card";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { Notice } from "@/components/ui/notice";
import { getTrack } from "@/content/interview";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { deleteInterviewSessionAction } from "../../actions";
import { FeedbackView } from "../../feedback-view";

export const metadata: Metadata = { title: "Interview session" };

export default async function SessionPage({ params, searchParams }: PageProps<"/interview/session/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  const viewer = await requireViewer();
  const db = await getDb();
  const session = await db.first("interview_sessions", { eq: { id, user_id: viewer.id } });
  if (!session) notFound();
  const track = getTrack(session.track);
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/interview" className="text-sm font-semibold text-teal-700 hover:underline">← Interview Lab</Link>
      {sp.saved && <Notice tone="success" className="mt-4">Session saved.</Notice>}
      <h1 className="mt-4 text-3xl font-extrabold">{track?.title ?? "Interview session"}</h1>
      <p className="mt-1 text-slate-text">{formatDate(session.created_at)}{session.self_rating && ` · You rated your confidence ${session.self_rating}/5`}</p>
      <div className="mt-6 space-y-5">
        {session.answers.map((a) => (
          <Card key={a.questionId}>
            <CardBody>
              <h2 className="text-lg font-bold">{a.question}</h2>
              <p className="mt-3 whitespace-pre-wrap text-ink/85">{a.answer}</p>
              {a.feedback && <div className="mt-5"><FeedbackView feedback={a.feedback} /></div>}
            </CardBody>
          </Card>
        ))}
      </div>
      <form action={deleteInterviewSessionAction} className="mt-8">
        <input type="hidden" name="id" value={session.id} />
        <ConfirmSubmit title="Delete this session?" description="Your answers and feedback for this session will be permanently deleted.">Delete session</ConfirmSubmit>
      </form>
    </div>
  );
}
