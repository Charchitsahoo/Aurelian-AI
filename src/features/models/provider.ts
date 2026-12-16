import "server-only";

import { google } from "@ai-sdk/google";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import type { LanguageModelV4 } from "@ai-sdk/provider";

import { models, type Model } from "@/features/models/models";

function isConfigured(model: Model) {
  return Boolean(
    model.provider === "google"
      ? process.env.GOOGLE_GENERATIVE_AI_API_KEY
      : process.env.OPENROUTER_API_KEY,
  );
}

function create(model: Model): LanguageModelV4 {
  if (model.provider === "google") return google(model.id);

  return createOpenAICompatible({
    name: "openrouter",
    baseURL: "https://openrouter.ai/api/v1",
    apiKey: process.env.OPENROUTER_API_KEY,
  }).chatModel(model.id);
}

/** The chosen model first, then the others, leaving out providers that have no key. */
export function candidates(selectedId: string) {
  return [...models]
    .sort((a, b) => Number(b.id === selectedId) - Number(a.id === selectedId))
    .filter(isConfigured);
}

/**
 * One model that moves on to the next candidate when a request is refused,
 * for example when a free limit is used up. `onAnswer` reports which one replied.
 */
export function withFallback(list: Model[], onAnswer: (id: string) => void): LanguageModelV4 {
  return {
    specificationVersion: "v4",
    provider: "fallback",
    modelId: list[0].id,
    supportedUrls: {},
    doGenerate: () => Promise.reject(new Error("Only streaming is supported.")),
    async doStream(options) {
      let lastError: unknown;
      for (const model of list) {
        try {
          const result = await create(model).doStream(options);
          onAnswer(model.id);
          return result;
        } catch (error) {
          if (options.abortSignal?.aborted) throw error;
          lastError = error;
          console.error(`${model.id} refused the request:`, error instanceof Error ? error.message : error);
        }
      }
      throw lastError;
    },
  };
}
