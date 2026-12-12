import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { AIProvider, GenerateOptions, GenerateResult } from "./provider";

/** Claude via the official Anthropic SDK. API key is read from ANTHROPIC_API_KEY on the server only. */
export class AnthropicProvider implements AIProvider {
  readonly name = "anthropic";
  private client = new Anthropic({ maxRetries: 2, timeout: 60_000 });
  constructor(private model: string) {}

  async generate({ system, messages, maxTokens = 2000, purpose }: GenerateOptions): Promise<GenerateResult> {
    try {
      const response = await this.client.beta.messages.create({
        model: this.model,
        max_tokens: maxTokens,
        system,
        messages,
        // Conversational replies: keep effort low for responsiveness and cost.
        output_config: { effort: "low" },
        // On a safety decline, the API retries on an appropriate fallback model.
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
      });
      if (response.stop_reason === "refusal") return { ok: false, reason: "refused" };
      const text = response.content
        .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
        .map((b) => b.text)
        .join("\n")
        .trim();
      return text ? { ok: true, text } : { ok: false, reason: "error" };
    } catch (error) {
      if (error instanceof Anthropic.RateLimitError) return { ok: false, reason: "rate_limited" };
      if (error instanceof Anthropic.AuthenticationError) {
        console.error(`[ai:${purpose}] authentication failed - check ANTHROPIC_API_KEY`);
        return { ok: false, reason: "unavailable" };
      }
      if (error instanceof Anthropic.APIError) {
        console.error(`[ai:${purpose}] API error ${error.status}`);
        return { ok: false, reason: error.status && error.status >= 500 ? "unavailable" : "error" };
      }
      console.error(`[ai:${purpose}] request failed`, error instanceof Error ? error.name : "unknown");
      return { ok: false, reason: "unavailable" };
    }
  }
}
