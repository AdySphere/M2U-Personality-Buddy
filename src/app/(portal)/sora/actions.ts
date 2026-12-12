"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { AI_FAILURE_MESSAGES, getAIProvider } from "@/lib/ai";
import type { ChatTurn } from "@/lib/ai/provider";
import { requireViewer } from "@/lib/auth/viewer";
import { getDb } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { lintCopy, type TraitResult } from "@/lib/personality";
import { buildSoraSystemPrompt, needsSafetyResponse, personalitySummary, SAFETY_RESPONSE, SORA_CONTEXTS } from "@/lib/sora/prompt";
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
      history = [];
    }
  }

  let reply: string;
  if (needsSafetyResponse(text)) {
    reply = SAFETY_RESPONSE;
  } else {
    // Personality data reaches SORA only when the user opted in (spec §6.1, T8).
    let personality: string | null = null;
    if (viewer.preferences.sora_use_personality) {
      const latest = await db.first("personality_snapshots", { eq: { user_id: viewer.id }, order: { column: "created_at", ascending: false } });
      if (latest) personality = personalitySummary(latest.traits as TraitResult[]);
    }
    const request = {
      purpose: "sora" as const,
      system: buildSoraSystemPrompt({ name: viewer.profile.display_name, focusAreas: viewer.profile.focus_areas, context, personality }),
      messages: [...history.slice(-19), { role: "user" as const, content: text }],
      maxTokens: 1500,
    };
    let result = await provider.generate(request);
    if (!result.ok) return { ok: false, error: AI_FAILURE_MESSAGES[result.reason] };
    // Language lint (§7.3): one regeneration, then a safe fallback.
    if (lintCopy(result.text).length) {
      result = await provider.generate({
        ...request,
        system: `${request.system}\n\nYour previous draft used a personality type label or wording these rules don't allow. Rewrite without it.`,
      });
      if (!result.ok || lintCopy(result.text).length) {
        result = { ok: true, text: "I'd rather not put a label on you. Tendencies can shift with time and situation. Could you tell me a bit more about what you'd like to work on, so we can find a practical next step together?" };
      }
    }
    reply = result.ok ? result.text : "";
  }

  await incrementUsage(db, viewer.id, "sora_messages");
  // A new conversation is only created once SORA has replied, so failed attempts leave no empty entries.
  if (save && !conversationId) {
    const conv = await db.insert("sora_conversations", { user_id: viewer.id, title: text.slice(0, 60), context });
    conversationId = conv.id;
  }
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
