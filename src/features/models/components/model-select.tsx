"use client";

import { useEffect } from "react";

import { isModelId, models } from "@/features/models/models";
import { useModelStore } from "@/features/models/store";

export function ModelSelect() {
  const { modelId, setModelId } = useModelStore();

  useEffect(() => {
    void Promise.resolve(useModelStore.persist.rehydrate()).then(() => {
      // Forget a saved model that is no longer offered.
      const saved = useModelStore.getState().modelId;
      if (!isModelId(saved)) useModelStore.getState().setModelId(models[0].id);
    });
  }, []);

  return (
    <select
      aria-label="Model"
      value={modelId}
      onChange={(event) => setModelId(event.target.value)}
      className="rounded-md border bg-background px-2 py-1 text-xs outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {models.map((model) => (
        <option key={model.id} value={model.id}>
          {model.name}
        </option>
      ))}
    </select>
  );
}
