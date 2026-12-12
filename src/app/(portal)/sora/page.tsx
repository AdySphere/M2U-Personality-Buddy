import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle, Plus, Trash2 } from "lucide-react";
import { PageHeader } from "@/components/portal/page-header";
import { buttonVariants } from "@/components/ui/button";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { Notice } from "@/components/ui/notice";
import { getAIProvider } from "@/lib/ai";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { SORA_CONTEXTS } from "@/lib/sora/prompt";
import { getUsage } from "@/lib/usage";
import { cn, formatDate } from "@/lib/utils";
import { deleteAllConversationsAction, deleteConversationAction } from "./actions";
import { SoraChat } from "./sora-chat";

export const metadata: Metadata = { title: "SORA" };

export default async function SoraPage({ searchParams }: PageProps<"/sora">) {
  const viewer = await requireViewer("/sora");
  const sp = await searchParams;
  const db = await getDb();
  const contextKey = typeof sp.context === "string" && SORA_CONTEXTS[sp.context] ? sp.context : "general";
  const enabled = Boolean(getAIProvider());
  const save = viewer.preferences.sora_save_history;
  const conversations = save
    ? await db.list("sora_conversations", { eq: { user_id: viewer.id }, order: { column: "updated_at", ascending: false }, limit: 30 })
    : [];
  const active = typeof sp.c === "string" ? conversations.find((c) => c.id === sp.c) ?? null : null;
  const messages = active
    ? (await db.list("sora_messages", { eq: { conversation_id: active.id, user_id: viewer.id }, order: { column: "created_at" } })).map((m) => ({ role: m.role, content: m.content }))
    : [];
  const ctx = SORA_CONTEXTS[active?.context ?? contextKey] ?? SORA_CONTEXTS.general;
  const usage = await getUsage(db, viewer.id);
  const remaining = Math.max(0, viewer.limits.soraMessagesPerMonth - usage.soraMessages);

  return (
    <>
      <PageHeader eyebrow="Your companion" title="SORA">
        Think things through, practise conversations and plan next steps. SORA is an AI companion, not a therapist or adviser.{" "}
        <Link href="/legal/ai-disclaimer" className="font-semibold text-teal-700 underline">How SORA works</Link>
      </PageHeader>
      {sp.deleted && <Notice tone="success" className="mb-5">{sp.deleted === "all" ? "All SORA conversations deleted." : "Conversation deleted."}</Notice>}
      {!enabled ? (
        <Notice tone="warning" title="SORA isn't switched on yet">
          SORA needs an AI provider to be configured by the M2U Personality Buddy team.
          {viewer.adminRole && <> Admins: set <code>AI_PROVIDER=anthropic</code> and <code>ANTHROPIC_API_KEY</code> on the server (see README).</>}
          {" "}In the meantime, you can use the <Link href="/journal/new" className="underline">journal</Link>, <Link href="/goals/new" className="underline">goal planner</Link> or <Link href="/interview" className="underline">Interview Lab</Link>.
        </Notice>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[16rem_1fr]">
          <aside aria-label="Conversations" className="order-2 lg:order-1">
            <Link href={`/sora${contextKey !== "general" ? `?context=${contextKey}` : ""}`} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-full")}>
              <Plus aria-hidden className="h-4 w-4" /> New conversation
            </Link>
            <nav aria-label="Topics" className="mt-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-text">Start from a world</p>
              <ul className="flex flex-wrap gap-1.5 lg:flex-col">
                {Object.entries(SORA_CONTEXTS).map(([key, c]) => (
                  <li key={key}>
                    <Link href={`/sora?context=${key}`} aria-current={!active && key === contextKey ? "page" : undefined} className="block rounded-lg px-2.5 py-1.5 text-sm text-slate-text hover:bg-white aria-[current=page]:bg-white aria-[current=page]:font-semibold aria-[current=page]:text-navy-900">
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            {save ? (
              <div className="mt-6">
                <p className="mb-2 text-xs font-bold uppercase tracking-widest text-slate-text">Recent</p>
                {conversations.length === 0 ? (
                  <p className="text-sm text-slate-text">No saved conversations yet.</p>
                ) : (
                  <ul className="space-y-1">
                    {conversations.map((c) => (
                      <li key={c.id} className="group flex items-center gap-1">
                        <Link href={`/sora?c=${c.id}`} aria-current={active?.id === c.id ? "page" : undefined} className="min-w-0 flex-1 rounded-lg px-2.5 py-2 text-sm hover:bg-white aria-[current=page]:bg-white aria-[current=page]:font-semibold">
                          <span className="block truncate text-navy-900">{c.title}</span>
                          <span className="text-xs text-slate-text">{formatDate(c.updated_at)}</span>
                        </Link>
                        <form action={deleteConversationAction}>
                          <input type="hidden" name="id" value={c.id} />
                          <button aria-label={`Delete conversation “${c.title}”`} className="grid h-8 w-8 place-items-center rounded-full text-slate-text hover:bg-maroon-50 hover:text-maroon-800"><Trash2 className="h-4 w-4" /></button>
                        </form>
                      </li>
                    ))}
                  </ul>
                )}
                {conversations.length > 0 && (
                  <form action={deleteAllConversationsAction} className="mt-4">
                    <ConfirmSubmit title="Delete all SORA conversations?" description="Every saved conversation and message will be permanently deleted." confirmLabel="Delete all">Delete all history</ConfirmSubmit>
                  </form>
                )}
              </div>
            ) : (
              <p className="mt-6 rounded-xl bg-white p-3 text-xs text-slate-text">History saving is off. <Link href="/settings" className="underline">Change in settings</Link>.</p>
            )}
          </aside>
          <div className="order-1 lg:order-2">
            <div className="mb-3 flex items-center gap-2 text-sm text-slate-text">
              <MessageCircle aria-hidden className="h-4 w-4 text-teal-700" /> {active ? active.title : ctx.label}
            </div>
            <SoraChat
              key={active?.id ?? `new-${contextKey}`}
              conversationId={active?.id ?? null}
              initialMessages={messages}
              context={active?.context ?? contextKey}
              starters={ctx.starters}
              saveHistory={save}
              remaining={remaining}
            />
          </div>
        </div>
      )}
    </>
  );
}
