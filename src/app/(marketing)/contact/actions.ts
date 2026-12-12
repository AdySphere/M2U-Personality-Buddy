"use server";

import { z } from "zod";
import { getDb } from "@/lib/db";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import type { FormState } from "@/lib/validation/forms";

const schema = z.object({
  name: z.string().trim().min(1, "Please tell us your name.").max(100),
  email: z.email("Enter a valid email address.").max(254),
  topic: z.enum(["general", "account", "membership", "privacy", "partnership", "perspectives"]),
  message: z.string().trim().min(10, "Please write a little more (at least 10 characters).").max(4000),
  website: z.string().max(0).optional(), // honeypot
});

export async function contactAction(_: FormState, formData: FormData): Promise<FormState> {
  const ip = await clientIp();
  if (!rateLimit(`contact:${ip}`, 5, 60 * 60_000).ok) return { status: "error", message: "You've sent several messages recently. Please try again later." };
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const fe = z.flattenError(parsed.error).fieldErrors;
    if (fe.website) return { status: "success", message: "Thank you. Your message has been received." };
    return { status: "error", fieldErrors: fe };
  }
  const { website: _hp, ...data } = parsed.data;
  void _hp;
  try {
    const db = await getDb();
    await db.append("contact_messages", data);
  } catch {
    return { status: "error", message: "We couldn't send your message just now. Please try again in a few minutes." };
  }
  return { status: "success", message: "Thank you. Your message has been received and we'll reply by email." };
}
