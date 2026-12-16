import { notFound } from "next/navigation";

import { Chat } from "@/features/chat/components/chat";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/session";

export default async function ChatPage({ params }: PageProps<"/chat/[chatId]">) {
  const user = await requireUser();
  const { chatId } = await params;

  const chat = await getDb().chat.findFirst({
    where: { id: chatId, userId: user.id },
    include: { messages: { orderBy: { createdAt: "asc" } } },
  });
  if (!chat) notFound();

  return (
    <Chat
      key={chat.id}
      chatId={chat.id}
      initialMessages={chat.messages.map((message) => ({
        id: message.id,
        role: message.role === "assistant" ? "assistant" : "user",
        parts: [{ type: "text", text: message.content }],
        metadata: { model: message.model ?? undefined },
      }))}
    />
  );
}
