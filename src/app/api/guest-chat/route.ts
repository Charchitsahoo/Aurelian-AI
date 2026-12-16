import { cookies } from "next/headers";
import { z } from "zod";

import { MAX_MESSAGE_LENGTH } from "@/features/chat/limits";
import { streamReply } from "@/features/chat/reply";
import { GUEST_LIMIT, GUEST_MESSAGE_LENGTH } from "@/features/guest/limits";
import { takeGuestMessage } from "@/features/guest/usage";
import { isModelId } from "@/features/models/models";
import { candidates } from "@/features/models/provider";
import { getUser } from "@/lib/session";

export const maxDuration = 60;

const bodySchema = z.object({
  model: z.string().refine(isModelId),
  // Nothing is stored for guests, so the browser sends the short conversation each time.
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().trim().min(1).max(MAX_MESSAGE_LENGTH * 2) }))
    .min(1)
    .max(GUEST_LIMIT * 2 - 1)
    .refine((all) => all.at(-1)!.role === "user" && all.every((m) => m.role !== "user" || m.text.length <= GUEST_MESSAGE_LENGTH)),
});

function fail(status: number, message: string) {
  return new Response(message, { status });
}

export async function POST(request: Request) {
  if (await getUser()) return fail(400, "You are signed in. Open your chats to continue.");

  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail(400, "That message could not be read.");

  const available = candidates(body.data.model);
  if (available.length === 0 || !process.env.BETTER_AUTH_SECRET) return fail(500, "No AI key is set up yet.");

  const jar = await cookies();
  const saved = jar.get("guest")?.value;
  const guestId = z.uuid().safeParse(saved).success ? saved! : crypto.randomUUID();
  jar.set("guest", guestId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
  });

  // Vercel sets this header itself, so a visitor cannot choose it.
  const address = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const giveBack = await takeGuestMessage(guestId, address);
  if (!giveBack) return fail(429, "Your free messages are used up. Sign in to keep chatting.");

  return streamReply({
    history: body.data.messages.map((message, i) => ({
      id: String(i),
      role: message.role,
      parts: [{ type: "text", text: message.text }],
    })),
    available,
    maxOutputTokens: 2048,
    onReply: async ({ content }) => {
      if (!content) await giveBack();
    },
  });
}
