import type { UIMessage } from "ai";

/** `model` is the model that actually wrote a reply, which may be a backup. */
export type ChatMessage = UIMessage<{ model?: string }>;
