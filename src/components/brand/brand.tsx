import { Sparkles } from "lucide-react";

import { siteConfig } from "@/lib/site";

export function Brand() {
  return (
    <span className="flex items-center gap-2 text-lg font-semibold tracking-tight whitespace-nowrap">
      <Sparkles className="size-4 text-primary" aria-hidden />
      {siteConfig.name}
    </span>
  );
}
