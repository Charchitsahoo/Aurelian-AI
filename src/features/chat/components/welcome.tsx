"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Code, Lightbulb, PenLine } from "lucide-react";

import { createChat } from "@/features/chat/actions";
import { Composer } from "@/features/chat/components/composer";
import { askOnArrival } from "@/features/chat/pending";

const ideas = [
  { icon: BookOpen, text: "Explain a topic simply" },
  { icon: Code, text: "Help me fix a bug" },
  { icon: PenLine, text: "Draft an email" },
  { icon: Lightbulb, text: "Suggest project ideas" },
];

export function Welcome({ name }: { name: string }) {
  const router = useRouter();
  const [idea, setIdea] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  async function start(text: string) {
    setBusy(true);
    setError(undefined);
    try {
      const id = await createChat(text);
      askOnArrival(id);
      router.push(`/chat/${id}`);
    } catch (cause) {
      setError("Could not start the chat. Please try again.");
      setBusy(false);
      throw cause;
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-4">
      <div className="flex flex-1 flex-col justify-center gap-6">
        <h1 className="text-center text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
          How can I help, {name.split(" ")[0]}?
        </h1>
        <ul className="grid gap-3 sm:grid-cols-2">
          {ideas.map(({ icon: Icon, text }) => (
            <li key={text}>
              <button
                type="button"
                onClick={() => setIdea(`${text}: `)}
                className="flex w-full cursor-pointer items-center gap-3 rounded-2xl border bg-card p-4 text-left text-sm shadow-sm outline-none transition hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                  <Icon className="size-4" aria-hidden />
                </span>
                {text}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <Composer key={idea} initialText={idea} onSend={start} busy={busy} />
        {error && (
          <p className="mt-2 text-center text-sm text-destructive" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
