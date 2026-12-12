import "server-only";
import { config, isAIConfigured } from "@/lib/config";
import { AnthropicProvider } from "./anthropic";
import type { AIProvider } from "./provider";

let provider: AIProvider | null = null;

/** Returns the configured provider, or null when no AI provider is set up. */
export function getAIProvider(): AIProvider | null {
  if (!isAIConfigured) return null;
  if (!provider) {
    switch (config.ai.provider) {
      case "anthropic":
        provider = new AnthropicProvider(config.ai.model);
        break;
      default:
        return null;
    }
  }
  return provider;
}

export const AI_FAILURE_MESSAGES = {
  refused: "SORA can't help with that request. Try rephrasing, or ask about something else.",
  rate_limited: "SORA is busy right now. Please try again in a minute.",
  unavailable: "SORA is temporarily unavailable. Please try again shortly.",
  error: "Something went wrong generating a reply. Please try again.",
} as const;
