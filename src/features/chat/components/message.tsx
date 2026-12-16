import { memo } from "react";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import { modelName } from "@/features/models/models";

type Props = { role: string; text: string; model?: string; streaming?: boolean };

const components: Components = {
  a: ({ href, children }) => (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
};

export const Message = memo(function Message({ role, text, model, streaming }: Props) {
  if (role === "user") {
    return (
      <div className="ml-auto max-w-[85%] rounded-2xl bg-accent px-4 py-2 break-words whitespace-pre-wrap text-accent-foreground">
        {text}
      </div>
    );
  }

  return (
    <div className="min-w-0 break-words">
      <div className={streaming ? "markdown streaming" : "markdown"}>
        {/* Images are left out: loading one would contact whatever address the reply names. */}
        <Markdown remarkPlugins={[remarkGfm]} components={components} disallowedElements={["img"]}>
          {text}
        </Markdown>
      </div>
      {model && <p className="mt-1 text-xs text-muted-foreground">{modelName(model)}</p>}
    </div>
  );
});
