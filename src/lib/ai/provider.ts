/**
 * Provider-neutral interface for text generation. SORA and AI feedback only
 * depend on this, so the provider can be changed by adding another adapter.
 */
export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export interface GenerateOptions {
  system: string;
  messages: ChatTurn[];
  maxTokens?: number;
  /** Short identifier for logs/metrics, never user content. */
  purpose: "sora" | "interview-feedback";
}

export type GenerateResult =
  | { ok: true; text: string }
  | { ok: false; reason: "refused" | "rate_limited" | "unavailable" | "error" };

export interface AIProvider {
  readonly name: string;
  generate(opts: GenerateOptions): Promise<GenerateResult>;
}
