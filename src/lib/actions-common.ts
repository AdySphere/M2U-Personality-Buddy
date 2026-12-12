import "server-only";
import { z } from "zod";
import type { FormState } from "@/lib/validation/forms";

export function zodFail(error: z.ZodError): FormState {
  return { status: "error", message: "Please check the highlighted fields.", fieldErrors: z.flattenError(error).fieldErrors as Record<string, string[]> };
}

export const fail = (message: string): FormState => ({ status: "error", message });
export const ok = (message?: string): FormState => ({ status: "success", message });

/** Collect repeated form fields (checkbox groups) safely. */
export function many(formData: FormData, key: string, allowed?: readonly string[]) {
  const values = formData.getAll(key).map(String).filter(Boolean);
  const unique = [...new Set(values)];
  return allowed ? unique.filter((v) => allowed.includes(v)) : unique;
}
