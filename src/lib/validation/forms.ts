export type FormState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
};
export const idle: FormState = { status: "idle" };

export function safeNext(next: unknown, fallback = "/dashboard") {
  // Only allow same-site relative paths to prevent open redirects.
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : fallback;
}
