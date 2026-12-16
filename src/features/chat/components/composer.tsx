"use client";

import { useState } from "react";
import { ArrowUp, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MAX_MESSAGE_LENGTH } from "@/features/chat/limits";
import { ModelSelect } from "@/features/models/components/model-select";

type Props = {
  onSend: (text: string) => void | Promise<void>;
  busy?: boolean;
  onStop?: () => void;
  initialText?: string;
};

export function Composer({ onSend, busy, onStop, initialText = "" }: Props) {
  const [text, setText] = useState(initialText);

  async function submit() {
    const value = text.trim();
    if (!value || busy) return;
    setText("");
    try {
      await onSend(value);
    } catch {
      setText(value);
    }
  }

  return (
    <form
      className="rounded-2xl border bg-card p-2 focus-within:ring-2 focus-within:ring-ring"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <textarea
        aria-label="Message"
        autoFocus={Boolean(initialText)}
        placeholder="Ask anything…"
        rows={2}
        maxLength={MAX_MESSAGE_LENGTH}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            void submit();
          }
        }}
        className="max-h-40 w-full resize-none bg-transparent px-2 py-1 text-sm outline-none field-sizing-content"
      />
      <div className="flex items-center justify-between">
        <ModelSelect />
        {busy && onStop ? (
          <Button type="button" size="icon" aria-label="Stop" onClick={onStop}>
            <Square />
          </Button>
        ) : (
          <Button type="submit" size="icon" aria-label="Send" disabled={busy || !text.trim()}>
            <ArrowUp />
          </Button>
        )}
      </div>
    </form>
  );
}
