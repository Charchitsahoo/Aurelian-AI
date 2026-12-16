// Models with a free tier. Model names are retired over time, so check these if one stops working:
// https://ai.google.dev/gemini-api/docs/models and https://openrouter.ai/models
// The order matters: it is also the order backups are tried in.
// `thinking` is the least reasoning each model accepts, so that replies start sooner.
export const models = [
  { id: "gemini-3.8-flash", name: "Gemini 3.8 Flash", provider: "google", thinking: "low" },
  { id: "gemini-3.5-flash-lite", name: "Gemini 3.5 Flash-Lite", provider: "google", thinking: "minimal" },
  { id: "gemini-3.1-flash-lite", name: "Gemini 3.1 Flash-Lite", provider: "google", thinking: "minimal" },
  // OpenRouter picks whichever free model is available.
  { id: "openrouter/free", name: "OpenRouter Free", provider: "openrouter", thinking: "low" },
] as const;

export type Model = (typeof models)[number];

export const defaultModelId: string = models[0].id;

export function isModelId(id: string) {
  return models.some((model) => model.id === id);
}

export function modelName(id: string) {
  return models.find((model) => model.id === id)?.name ?? id;
}
