"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { AI_FAILURE_MESSAGES, getAIProvider } from "@/lib/ai";
import type { ChatTurn } from "@/lib/ai/provider";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { buildSoraSystemPrompt, needsSafetyResponse, SAFETY_RESPONSE, SORA_CONTEXTS } from "@/lib/sora/prompt";
import { getUsage, incrementUsage } from "@/lib/usage";

const input = z.object({
  conversationId: z.string().uuid().nullable(),
  text: z.string().trim().min(1).max(4000),
  context: z.string().max(40).default("general"),
  // Only used when the user has turned off saved history (nothing is stored server-side).
  localHistory: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(8000) })).max(20).default([]),
});

export type SendResult =
  | { ok: true; conversationId: string | null; reply: string; remaining: number }
  | { ok: false; error: string };

export async function sendSoraMessage(raw: z.input<typeof input>): Promise<SendResult> {
  const viewer = await requireViewer();
  const parsed = input.safeParse(raw);
  if (!parsed.success) return { ok: false, error: "Your message couldn't be sent. Messages can be up to 4,000 characters." };
  const { text, localHistory } = parsed.data;
  const context = SORA_CONTEXTS[parsed.data.context] ? parsed.data.context : "general";

  const provider = getAIProvider();
  if (!provider) return { ok: false, error: "SORA isn't switched on yet." };
  if (!rateLimit(`sora:${viewer.id}`, 12, 60_000).ok) return { ok: false, error: "You're sending messages quickly. Please wait a moment." };

  const db = await getDb();
  const usage = await getUsage(db, viewer.id);
  const limit = viewer.limits.soraMessagesPerMonth;
  if (usage.soraMessages >= limit) {
    return { ok: false, error: `You've used all ${limit} SORA messages included in your plan this month. They reset on the 1st.` };
  }

  const save = viewer.preferences.sora_save_history;
  let conversationId = save ? parsed.data.conversationId : null;
  let history: ChatTurn[] = localHistory;

  if (save) {
    if (conversationId) {
      const conv = await db.first("sora_conversations", { eq: { id: conversationId, user_id: viewer.id } });
      if (!conv) return { ok: false, error: "That conversation couldn't be found." };
      const msgs = await db.list("sora_messages", { eq: { conversation_id: conversationId, user_id: viewer.id }, order: { column: "created_at", ascending: false }, limit: 20 });
      history = msgs.reverse().map((m) => ({ role: m.role, content: m.content }));
    } else {
      const conv = await db.insert("sora_conversations", { user_id: viewer.id, title: text.slice(0, 60), context });
      conversationId = conv.id;
      history = [];
    }
  }

  let reply: string;
  if (needsSafetyResponse(text)) {
    reply = SAFETY_RESPONSE;
  } else {
    const result = await provider.generate({
      purpose: "sora",
      system: buildSoraSystemPrompt({ name: viewer.profile.display_name, focusAreas: viewer.profile.focus_areas, context }),
      messages: [...history.slice(-19), { role: "user", content: text }],
      maxTokens: 1500,
    });
    if (!result.ok) return { ok: false, error: AI_FAILURE_MESSAGES[result.reason] };
    reply = result.text;
  }

  await incrementUsage(db, viewer.id, "sora_messages");
  if (save && conversationId) {
    await db.insert("sora_messages", { conversation_id: conversationId, user_id: viewer.id, role: "user", content: text });
    await db.insert("sora_messages", { conversation_id: conversationId, user_id: viewer.id, role: "assistant", content: reply });
    await db.update("sora_conversations", { id: conversationId, user_id: viewer.id }, {});
    revalidatePath("/sora");
  }
  return { ok: true, conversationId, reply, remaining: Math.max(0, limit - usage.soraMessages - 1) };
}

export async function deleteConversationAction(formData: FormData) {
  const viewer = await requireViewer();
  const id = String(formData.get("id") ?? "");
  const db = await getDb();
  await db.remove("sora_messages", { conversation_id: id, user_id: viewer.id });
  await db.remove("sora_conversations", { id, user_id: viewer.id });
  revalidatePath("/sora");
  redirect("/sora?deleted=1");
}

export async function deleteAllConversationsAction() {
  const viewer = await requireViewer();
  const db = await getDb();
  await db.remove("sora_messages", { user_id: viewer.id });
  await db.remove("sora_conversations", { user_id: viewer.id });
  revalidatePath("/sora");
  redirect("/sora?deleted=all");
}
