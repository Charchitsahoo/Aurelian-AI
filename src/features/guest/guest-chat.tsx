"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { Sparkles } from "lucide-react";

import { Brand } from "@/components/brand/brand";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { GoogleButton } from "@/features/auth/components/google-button";
import { Composer } from "@/features/chat/components/composer";
import { Message } from "@/features/chat/components/message";
import type { ChatMessage } from "@/features/chat/types";
import { ModelSelect } from "@/features/models/components/model-select";
import { useModelStore } from "@/features/models/store";

import { GUEST_LIMIT, GUEST_MESSAGE_LENGTH } from "./limits";
import { loadGuestChat, storeGuestChat } from "./storage";

const ideas = ["Explain black holes simply", "Plan two days in Edinburgh", "Help me write a polite email"];

const textOf = (message: ChatMessage) =>
  message.parts.map((part) => (part.type === "text" ? part.text : "")).join("");

export function GuestChat({ initialLeft }: { initialLeft: number }) {
  const [left, setLeft] = useState(initialLeft);
  const [restored, setRestored] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  const [transport] = useState(
    () =>
      new DefaultChatTransport<ChatMessage>({
        api: "/api/guest-chat",
        prepareSendMessagesRequest: ({ messages }) => ({
          body: {
            model: useModelStore.getState().modelId,
            messages: messages
              .filter((message) => textOf(message))
              .map((message) => ({ role: message.role, text: textOf(message) })),
          },
        }),
        fetch: async (input, init) => {
          const response = await fetch(input, init);
          if (response.status === 429) setLeft(0);
          return response;
        },
      }),
  );

  const { messages, setMessages, sendMessage, regenerate, status, stop, error } = useChat<ChatMessage>({
    transport,
    throttle: 50,
    onFinish: ({ message, isError }) => {
      if (!isError && textOf(message)) setLeft((value) => Math.max(0, value - 1));
    },
  });

  // Brings back the chat after a reload.
  useEffect(() => {
    const saved = loadGuestChat();
    // A question that never got its reply is dropped.
    if (saved.at(-1)?.role === "user") saved.pop();
    queueMicrotask(() => {
      setMessages(
        saved.map((message, i) => ({
          id: `saved-${i}`,
          role: message.role,
          parts: [{ type: "text", text: message.text }],
          metadata: { model: message.model },
        })),
      );
      setRestored(true);
    });
  }, [setMessages]);

  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" });
    if (!restored || busy) return;
    storeGuestChat(
      messages
        .filter((message) => textOf(message))
        .map((message) => ({
          role: message.role === "assistant" ? "assistant" : "user",
          text: textOf(message),
          model: message.metadata?.model,
        })),
    );
  }, [messages, busy, restored]);

  const last = messages.at(-1);
  const noReply = last !== undefined && (last.role === "user" || !textOf(last));
  const locked = left === 0 && !busy;

  return (
    <div className="backdrop flex h-dvh flex-col">
      <header className="glass flex h-16 shrink-0 items-center justify-between gap-2 border-b px-4">
        <Brand />
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/sign-in">Sign in</Link>
          </Button>
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex min-h-full max-w-2xl flex-col gap-6 p-4" aria-live="polite" aria-busy={busy}>
          {messages.length === 0 && restored && !locked && (
            <div className="my-auto flex flex-col items-center gap-5 text-center">
              <Image src="/logo.png" alt="" width={88} height={88} className="float" priority />
              <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                Try it first. No sign-in needed.
              </h1>
              <p className="text-muted-foreground">Ask {GUEST_LIMIT} questions free, then sign in to carry on.</p>
              <ul className="flex flex-wrap justify-center gap-2">
                {ideas.map((idea) => (
                  <li key={idea}>
                    <Button variant="outline" className="rounded-full bg-card" onClick={() => void sendMessage({ text: idea })}>
                      {idea}
                    </Button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {messages.filter((message) => textOf(message)).map((message) => (
            <Message
              key={message.id}
              role={message.role}
              text={textOf(message)}
              model={message.metadata?.model}
              streaming={status === "streaming" && message === last && message.role === "assistant"}
            />
          ))}
          {busy && noReply && (
            <div className="typing flex h-6 items-center gap-1" role="status">
              <span className="sr-only">Thinking…</span>
              <span />
              <span />
              <span />
            </div>
          )}
          {error && !locked && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-destructive p-3 text-sm" role="alert">
              <span className="flex-1">{error.message}</span>
              <Button variant="outline" onClick={() => void regenerate()}>
                Try again
              </Button>
            </div>
          )}
          <div ref={end} />
        </div>
      </main>

      <div className="mx-auto w-full max-w-2xl space-y-2 p-4 pt-0">
        {locked ? (
          <section className="flex flex-col items-center gap-3 rounded-3xl border bg-card p-6 text-center shadow-xl" aria-label="Sign in to continue">
            <span className="grid size-11 place-items-center rounded-2xl bg-accent text-primary">
              <Sparkles aria-hidden />
            </span>
            <h2 className="text-lg font-semibold">Sign in to keep going</h2>
            <p className="max-w-sm text-sm text-muted-foreground">
              You have used your free messages.
              {messages.length > 0 && " Your chat comes with you and is saved to your account."}
            </p>
            <GoogleButton />
          </section>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <ModelSelect />
              <p className="text-xs font-medium text-muted-foreground" role="status">
                {left} free {left === 1 ? "message" : "messages"} left
              </p>
            </div>
            <Composer
              maxLength={GUEST_MESSAGE_LENGTH}
              busy={busy || !restored}
              onStop={busy ? () => void stop() : undefined}
              onSend={(text) => void sendMessage({ text })}
            />
          </>
        )}
      </div>
    </div>
  );
}
