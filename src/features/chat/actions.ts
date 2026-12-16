"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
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

  revalidatePath("/", "layout");
  return chat.id;
}

/** Deletes a chat and its messages. `isOpen` leaves the page of the chat being removed. */
export async function deleteChat(chatId: string, isOpen: boolean) {
  const user = await requireUser();
  // Filtering by owner means nobody can delete another user's chat.
  await getDb().chat.deleteMany({ where: { id: z.string().parse(chatId), userId: user.id } });
  revalidatePath("/", "layout");
  if (isOpen) redirect("/chat");
}

export async function setFavorite(chatId: string, favorite: boolean) {
  const user = await requireUser();
  const id = z.string().parse(chatId);
  // Plain SQL leaves `updatedAt` alone, so starring does not reorder the list.
  await getDb().$executeRaw`
    UPDATE "chat" SET "favorite" = ${z.boolean().parse(favorite)}
    WHERE "id" = ${id} AND "userId" = ${user.id}`;
  revalidatePath("/", "layout");
}
