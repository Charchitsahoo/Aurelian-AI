import "server-only";

import { google } from "@ai-sdk/google";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import type {
  LanguageModelV4,
  LanguageModelV4CallOptions,
  LanguageModelV4StreamPart,
  LanguageModelV4StreamResult,
} from "@ai-sdk/provider";

import { models, type Model } from "@/features/models/models";

/** How long a model may stay silent before the next one is tried. */
const SILENCE_LIMIT_MS = 10_000;

/** A model that just failed is tried last for this long, so the next question does not wait on it. */
const REST_MS = 60_000;
// Kept in this server's memory only. A fresh server simply starts with an empty list.
const restingUntil = new Map<string, number>();
const isResting = (model: Model) => (restingUntil.get(model.id) ?? 0) > Date.now();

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

function quickReplyOptions(model: Model): NonNullable<LanguageModelV4CallOptions["providerOptions"]> {
  return model.provider === "google"
    ? { google: { thinkingConfig: { thinkingLevel: model.thinking } } }
    : { openrouter: { reasoningEffort: model.thinking } };
}

/**
 * Starts a reply and waits for its first words, so that a model which fails, stalls or
 * sends nothing can still be replaced. After that the reply is passed through untouched.
 */
async function start(model: Model, options: LanguageModelV4CallOptions) {
  const startedAt = Date.now();
  const silence = new AbortController();
  const timer = setTimeout(() => silence.abort(), SILENCE_LIMIT_MS);
  const signals = options.abortSignal ? [options.abortSignal, silence.signal] : [silence.signal];

  try {
    const result = await create(model).doStream({
      ...options,
      providerOptions: { ...options.providerOptions, ...quickReplyOptions(model) },
      abortSignal: AbortSignal.any(signals),
    });
    const reader = result.stream.getReader();
    const early: LanguageModelV4StreamPart[] = [];

    for (;;) {
      const { done, value } = await reader.read();
      if (done) throw new Error("The reply was empty.");
      if (value.type === "error") throw value.error;
      early.push(value);
      // A model that is thinking is not stalled.
      if (value.type === "reasoning-delta") clearTimeout(timer);
      if (value.type === "text-delta" && value.delta) break;
    }

    // Shows up in the server logs, to compare how fast the models are.
    console.info(`${model.id}: first words after ${Date.now() - startedAt} ms`);

    const stream = new ReadableStream<LanguageModelV4StreamPart>({
      start(controller) {
        early.forEach((part) => controller.enqueue(part));
      },
      async pull(controller) {
        const { done, value } = await reader.read();
        if (done) controller.close();
        else controller.enqueue(value);
      },
      cancel: (reason) => reader.cancel(reason),
    });
    return { ...result, stream } satisfies LanguageModelV4StreamResult;
  } catch (error) {
    if (silence.signal.aborted) throw new Error("No reply in time.");
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * One model that moves on to the next candidate when one cannot reply,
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
      const ordered = [...list].sort((a, b) => Number(isResting(a)) - Number(isResting(b)));
      for (const model of ordered) {
        try {
          const result = await start(model, options);
          restingUntil.delete(model.id);
          onAnswer(model.id);
          return result;
        } catch (error) {
          if (options.abortSignal?.aborted) throw error;
          lastError = error;
          restingUntil.set(model.id, Date.now() + REST_MS);
          console.error(`${model.id} did not reply:`, error instanceof Error ? error.message : error);
        }
      }
      throw lastError;
    },
  };
}
