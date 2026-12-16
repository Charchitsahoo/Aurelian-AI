"use client";

import { useEffect } from "react";
import { ChevronDown, Sparkles } from "lucide-react";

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

  const icon = "pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 text-primary";

  return (
    <div className="relative w-fit max-w-full">
      <Sparkles className={`${icon} left-3`} aria-hidden />
      <select
        aria-label="Model"
        value={modelId}
        onChange={(event) => setModelId(event.target.value)}
        className="max-w-full cursor-pointer appearance-none rounded-xl bg-accent py-2.5 pr-10 pl-9 text-sm font-medium text-primary outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {models.map((model) => (
          <option key={model.id} value={model.id} className="bg-card text-foreground">
            {model.name}
          </option>
        ))}
      </select>
      <ChevronDown className={`${icon} right-3`} aria-hidden />
    </div>
  );
}
