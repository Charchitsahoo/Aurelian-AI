// Gemini models with a free tier. Check https://ai.google.dev/gemini-api/docs/models
// if one stops working: model names are retired over time.
export const models = [
  { id: "gemini-3.8-flash", name: "Gemini 3.8 Flash" },
  { id: "gemini-3.5-flash-lite", name: "Gemini 3.5 Flash-Lite" },
  { id: "gemini-3.1-flash-lite", name: "Gemini 3.1 Flash-Lite" },
] as const;

export const defaultModelId: string = models[0].id;

export function isModelId(id: string) {
  return models.some((model) => model.id === id);
}
