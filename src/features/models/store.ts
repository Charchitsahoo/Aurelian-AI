import { create } from "zustand";
import { persist } from "zustand/middleware";

import { defaultModelId } from "@/features/models/models";

type ModelState = { modelId: string; setModelId: (modelId: string) => void };

export const useModelStore = create<ModelState>()(
  persist(
    (set) => ({ modelId: defaultModelId, setModelId: (modelId) => set({ modelId }) }),
    // Loaded after mount, so server and browser render the same HTML.
    { name: "selected-model", skipHydration: true },
  ),
);
