"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { MAX_MESSAGE_LENGTH } from "@/features/chat/limits";
import { isModelId } from "@/features/models/models";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/session";

import { GUEST_LIMIT } from "./limits";

const messagesSchema = z
  .array(
    z.object({
      role: z.enum(["user", "assistant"]),
      text: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH * 2),
      model: z.string().optional(),
    }),
  )
  .min(1)
  .max(GUEST_LIMIT * 2);

/** Saves the chat started before signing in to the account that just signed in. */
export async function saveGuestChat(input: unknown) {
  const user = await requireUser();
  const messages = messagesSchema.parse(input);
  const start = Date.now() - messages.length;

  const chat = await getDb().chat.create({
    data: {
      userId: user.id,
      title: messages[0].text.replace(/\s+/g, " ").slice(0, 60),
      messages: {
        create: messages.map((message, i) => ({
          role: message.role,
          content: message.text,
          model: message.model && isModelId(message.model) ? message.model : null,
          // A millisecond apart, so they keep their order.
          createdAt: new Date(start + i),
        })),
      },
    },
  });

  revalidatePath("/", "layout");
  return chat.id;
}
