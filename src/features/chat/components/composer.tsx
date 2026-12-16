"use client";

import { useState } from "react";
import { ArrowUp, Square } from "lucide-react";

import { Button } from "@/components/ui/button";
import { MAX_MESSAGE_LENGTH } from "@/features/chat/limits";

type Props = {
  onSend: (text: string) => void | Promise<void>;
  busy?: boolean;
  onStop?: () => void;
  initialText?: string;
  maxLength?: number;
};

export function Composer({ onSend, busy, onStop, initialText = "", maxLength = MAX_MESSAGE_LENGTH }: Props) {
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
      className="flex items-end gap-2 rounded-3xl border bg-card p-2 shadow-lg shadow-black/5 focus-within:ring-2 focus-within:ring-ring"
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <textarea
        aria-label="Message"
        autoFocus={Boolean(initialText)}
        placeholder="Ask anything…"
        rows={1}
        maxLength={maxLength}
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
            event.preventDefault();
            void submit();
          }
        }}
        className="max-h-40 min-h-9 flex-1 resize-none bg-transparent px-3 py-2 text-sm outline-none field-sizing-content"
      />
      {busy && onStop ? (
        <Button type="button" size="icon" className="rounded-full" aria-label="Stop" onClick={onStop}>
          <Square />
        </Button>
      ) : (
        <Button
          type="submit"
          size="icon"
          className="rounded-full"
          aria-label="Send"
          disabled={busy || !text.trim()}
        >
          <ArrowUp />
        </Button>
      )}
    </form>
  );
}
