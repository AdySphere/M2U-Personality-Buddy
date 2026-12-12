import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import type { AIProvider, GenerateOptions, GenerateResult } from "./provider";

/** Claude via the official Anthropic SDK. API key is read from ANTHROPIC_API_KEY on the server only. */
export class AnthropicProvider implements AIProvider {
  readonly name = "anthropic";
  private client = new Anthropic({ maxRetries: 2, timeout: 60_000 });
  constructor(private model: string) {}

  private request(opts: GenerateOptions, withFallbacks: boolean) {
    const base = {
      model: this.model,
      max_tokens: opts.maxTokens ?? 2000,
      system: opts.system,
      messages: opts.messages,
      // Conversational replies: keep effort low for responsiveness and cost.
      output_config: { effort: "low" as const },
    };
    // On a safety decline, the API retries on an appropriate fallback model.
    return withFallbacks
      ? this.client.beta.messages.create({ ...base, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" })
      : this.client.beta.messages.create(base);
  }

  async generate(opts: GenerateOptions): Promise<GenerateResult> {
    const { purpose } = opts;
    try {
      let response;
      try {
        response = await this.request(opts, true);
      } catch (error) {
        // If this account can't use server-side fallbacks, retry once without them.
        if (!(error instanceof Anthropic.BadRequestError) || !/fallback|beta/i.test(error.message)) throw error;
        console.warn(`[ai:${purpose}] retrying without fallbacks: ${error.message.slice(0, 200)}`);
        response = await this.request(opts, false);
      }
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
        // The API's error message describes the request problem (never the user's text), e.g. a low credit balance.
        console.error(`[ai:${purpose}] API error ${error.status}: ${error.message.slice(0, 300)}`);
        if (/credit balance/i.test(error.message)) return { ok: false, reason: "unavailable" };
        return { ok: false, reason: error.status && error.status >= 500 ? "unavailable" : "error" };
      }
      console.error(`[ai:${purpose}] request failed`, error instanceof Error ? error.name : "unknown");
      return { ok: false, reason: "unavailable" };
    }
  }
}
