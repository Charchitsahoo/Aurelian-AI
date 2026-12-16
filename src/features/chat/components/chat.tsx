"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";

import { Button } from "@/components/ui/button";
import { Composer } from "@/features/chat/components/composer";
import { Message } from "@/features/chat/components/message";
import { shouldAskNow } from "@/features/chat/pending";
import type { ChatMessage } from "@/features/chat/types";
import { useModelStore } from "@/features/models/store";

const textOf = (message: ChatMessage) =>
  message.parts.map((part) => (part.type === "text" ? part.text : "")).join("");

export function Chat({ chatId, initialMessages }: { chatId: string; initialMessages: ChatMessage[] }) {
  const router = useRouter();
  const bottom = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  const [transport] = useState(
    () =>
      new DefaultChatTransport<ChatMessage>({
        api: "/api/chat",
        // The server holds the history, so only the newest question is sent.
        prepareSendMessagesRequest: ({ messages }) => {
          const last = messages.findLast((message) => message.role === "user")!;
          return {
            body: {
              chatId,
              model: useModelStore.getState().modelId,
              message: { id: last.id, text: textOf(last) },
            },
          };
        },
      }),
  );

  const { messages, sendMessage, regenerate, status, stop, error } = useChat<ChatMessage>({
    id: chatId,
    messages: initialMessages,
    transport,
    // Moves this chat to the top of the sidebar.
    onFinish: () => router.refresh(),
  });

  // A new chat arrives with one unanswered question: ask for the reply once.
  useEffect(() => {
    if (started.current || !shouldAskNow(chatId)) return;
    started.current = true;
    // Wait a tick so the saved model choice is loaded first.
    setTimeout(() => void regenerate(), 0);
  }, [chatId, regenerate]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [messages]);

  const busy = status === "submitted" || status === "streaming";
  const last = messages.at(-1);
  // No words on screen yet for the latest question.
  const noReply = last !== undefined && (last.role === "user" || !textOf(last));
  // For example after a failure, an empty reply or an early reload.
  const unanswered = status === "ready" && !error && noReply;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-2xl flex-col gap-6 p-4" aria-live="polite">
          {messages.filter((message) => textOf(message)).map((message) => (
            <Message
              key={message.id}
              role={message.role}
              text={textOf(message)}
              model={message.metadata?.model}
            />
          ))}
          {busy && noReply && (
            <p className="animate-pulse text-sm text-muted-foreground">Thinking…</p>
          )}
          {unanswered && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border p-3 text-sm">
              <span className="flex-1 text-muted-foreground">No reply yet.</span>
              <Button variant="outline" onClick={() => void regenerate()}>
                Get reply
              </Button>
            </div>
          )}
          {error && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-destructive p-3 text-sm" role="alert">
              <span className="flex-1">{error.message}</span>
              <Button variant="outline" onClick={() => void regenerate()}>
                Try again
              </Button>
            </div>
          )}
          <div ref={bottom} />
        </div>
      </div>
      <div className="mx-auto w-full max-w-2xl p-4 pt-0">
        <Composer onSend={(text) => void sendMessage({ text })} busy={busy} onStop={() => void stop()} />
      </div>
    </div>
  );
}
