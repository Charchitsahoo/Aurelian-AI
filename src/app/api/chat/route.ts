import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  generateId,
  smoothStream,
  streamText,
  toUIMessageStream,
  type ToolSet,
} from "ai";
import { z } from "zod";

import { HISTORY_LIMIT, MAX_MESSAGE_LENGTH } from "@/features/chat/limits";
import type { ChatMessage } from "@/features/chat/types";
import { dailyLimit, releaseDailyMessage, takeDailyMessage } from "@/features/chat/usage";
import { isModelId } from "@/features/models/models";
import { candidates, withFallback } from "@/features/models/provider";
import { getDb } from "@/lib/db";
import { getUser } from "@/lib/session";

export const maxDuration = 60;

const bodySchema = z.object({
  chatId: z.string().min(1).max(100),
  model: z.string().refine(isModelId),
  message: z.object({
    id: z.string().min(1).max(100),
    text: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH),
  }),
});

function fail(status: number, message: string) {
  return new Response(message, { status });
}

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return fail(401, "Please sign in again.");

  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail(400, "That message could not be read.");
  const { chatId, model, message } = body.data;

  const db = getDb();
  const chat = await db.chat.findFirst({ where: { id: chatId, userId: user.id } });
  if (!chat) return fail(404, "Chat not found.");

  const available = candidates(model);
  if (available.length === 0) return fail(500, "No AI key is set up yet.");

  if (!(await takeDailyMessage(user.id))) {
    return fail(429, `You have used all ${dailyLimit()} messages for today. The limit resets at midnight UTC.`);
  }

  // Skips the insert when the message is already saved (first reply, or a retry).
  await db.message.createMany({
    data: [{ id: message.id, chatId, role: "user", content: message.text }],
    skipDuplicates: true,
  });

  const recent = await db.message.findMany({
    where: { chatId },
    orderBy: { createdAt: "desc" },
    take: HISTORY_LIMIT,
  });
  const history: ChatMessage[] = recent.reverse().map((row) => ({
    id: row.id,
    role: row.role === "assistant" ? "assistant" : "user",
    parts: [{ type: "text", text: row.content }],
  }));

  let answeredBy: string = available[0].id;

  const result = streamText({
    model: withFallback(available, (id) => {
      answeredBy = id;
    }),
    messages: await convertToModelMessages(history),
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
        if (!content) return releaseDailyMessage(user.id);

        await db.message.create({
          data: { id: responseMessage.id, chatId, role: "assistant", content, model: answeredBy },
        });
        await db.chat.update({ where: { id: chatId }, data: { updatedAt: new Date() } });
      },
    }),
  });
}
