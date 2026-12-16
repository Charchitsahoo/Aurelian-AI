import { memo } from "react";

import { modelName } from "@/features/models/models";

type Props = { role: string; text: string; model?: string };

export const Message = memo(function Message({ role, text, model }: Props) {
  if (role === "user") {
    return (
      <div className="ml-auto max-w-[85%] rounded-2xl bg-accent px-4 py-2 break-words whitespace-pre-wrap text-accent-foreground">
        {text}
      </div>
    );
  }

  return (
    <div className="min-w-0 break-words">
      <div className="whitespace-pre-wrap">{text}</div>
      {model && <p className="mt-1 text-xs text-muted-foreground">{modelName(model)}</p>}
    </div>
  );
});
