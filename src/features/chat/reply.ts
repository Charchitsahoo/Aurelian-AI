import "server-only";

import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  generateId,
  smoothStream,
  streamText,
  toUIMessageStream,
  type ToolSet,
} from "ai";

import type { ChatMessage } from "@/features/chat/types";
import { withFallback, type candidates } from "@/features/models/provider";

type Options = {
  history: ChatMessage[];
  available: ReturnType<typeof candidates>;
  maxOutputTokens?: number;
  /** Runs once the reply is complete. `content` is empty when no model answered. */
  onReply: (reply: { id: string; content: string; model: string }) => Promise<unknown>;
};

/** Streams a model's reply to the last message of the history. */
export async function streamReply({ history, available, maxOutputTokens, onReply }: Options) {
  let answeredBy: string = available[0].id;

  const result = streamText({
    model: withFallback(available, (id) => {
      answeredBy = id;
    }),
    messages: await convertToModelMessages(history),
    maxOutputTokens,
    // A refused request goes to the next model, so there is no point repeating it.
    maxRetries: 0,
    // Recorded to trace cut-off replies: "stop" means the model finished normally.
    onFinish: ({ finishReason, text }) =>
      console.info(`${answeredBy} finished: ${finishReason}, ${text.length} characters`),
    // Models send text in uneven bursts. This passes it on a word at a time.
    experimental_transform: smoothStream({ chunking: "word", delayInMs: 8 }),
    onError: ({ error }) =>
      console.error("AI request failed:", error instanceof Error ? error.message : error),
  });
  // Keep generating and save the reply even if the tab is closed.
  result.consumeStream();

  return createUIMessageStreamResponse({
    stream: toUIMessageStream<ToolSet, ChatMessage>({
      stream: result.stream,
      originalMessages: history,
      generateMessageId: generateId,
      sendReasoning: false,
      messageMetadata: ({ part }) => (part.type === "finish" ? { model: answeredBy } : undefined),
      onError: () => "The free models are busy or used up for now. Please try again later.",
      onEnd: async ({ responseMessage }) => {
        const content = responseMessage.parts
          .map((part) => (part.type === "text" ? part.text : ""))
          .join("");
        await onReply({ id: responseMessage.id, content, model: answeredBy });
      },
    }),
  });
}
