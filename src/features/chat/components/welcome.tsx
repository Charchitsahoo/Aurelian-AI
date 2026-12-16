import { ArrowUp, BookOpen, Code, Lightbulb, PenLine } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ModelSelect } from "@/features/models/components/model-select";

const ideas = [
  { icon: BookOpen, text: "Explain a topic simply" },
  { icon: Code, text: "Help me fix a bug" },
  { icon: PenLine, text: "Draft an email" },
  { icon: Lightbulb, text: "Suggest project ideas" },
];

export function Welcome({ name }: { name: string }) {
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-4">
      <div className="flex flex-1 flex-col justify-center gap-6">
        <h1 className="text-center text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          How can I help, {name.split(" ")[0]}?
        </h1>
        <ul className="grid gap-3 sm:grid-cols-2">
          {ideas.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 rounded-xl border bg-card p-4 text-sm">
              <Icon className="size-4 text-primary" aria-hidden /> {text}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <div className="rounded-2xl border bg-card p-2">
          <textarea
            aria-label="Message"
            placeholder="Ask anything…"
            rows={2}
            disabled
            className="w-full resize-none bg-transparent px-2 py-1 text-sm outline-none disabled:cursor-not-allowed"
          />
          <div className="flex items-center justify-between">
            <ModelSelect />
            <Button size="icon" aria-label="Send" disabled>
              <ArrowUp />
            </Button>
          </div>
        </div>
        <p className="mt-2 text-center text-xs text-muted-foreground">Sending messages is not available yet.</p>
      </div>
    </div>
  );
}
