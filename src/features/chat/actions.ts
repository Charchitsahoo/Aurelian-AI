"use server";

import { z } from "zod";

import { MAX_MESSAGE_LENGTH } from "@/features/chat/limits";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/session";

const textSchema = z.string().trim().min(1).max(MAX_MESSAGE_LENGTH);

/** Creates a chat holding the first question. The chat page then asks for the reply. */
export async function createChat(text: string) {
  const user = await requireUser();
  const content = textSchema.parse(text);

  const chat = await getDb().chat.create({
    data: {
      userId: user.id,
      title: content.replace(/\s+/g, " ").slice(0, 60),
      messages: { create: { role: "user", content } },
    },
  });

  return chat.id;
}
