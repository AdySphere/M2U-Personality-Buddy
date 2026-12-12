import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/portal/page-header";
import { Card, CardBody } from "@/components/ui/card";
import { requireViewer } from "@/lib/auth/viewer";
import { getWorlds } from "@/lib/repos/content";
import { JournalForm } from "../journal-form";

export const metadata: Metadata = { title: "New journal entry" };

const PROMPTS = [
  "What's one thing you noticed about yourself today?",
  "What felt easier this week than it used to?",
  "What conversation is on your mind, and why?",
  "What would you like to remember about today?",
];

export default async function NewJournalEntryPage() {
  await requireViewer("/journal/new");
  const worlds = await getWorlds();
  const prompt = PROMPTS[new Date().getDate() % PROMPTS.length];
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/journal" className="text-sm font-semibold text-teal-700 hover:underline">← Journal</Link>
      <PageHeader title="New entry" className="mt-4">Write freely. There's no right way to do this.</PageHeader>
      <Card><CardBody className="sm:p-8"><JournalForm worlds={worlds} prompt={prompt} /></CardBody></Card>
    </div>
  );
}
