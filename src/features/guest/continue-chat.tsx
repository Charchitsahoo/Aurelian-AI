"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";

import { saveGuestChat } from "./actions";
import { loadGuestChat, storeGuestChat } from "./storage";

/** Right after signing in: moves a free chat into the account, then opens it. */
export function ContinueChat() {
  const router = useRouter();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const messages = loadGuestChat();
    if (!messages.length) return router.replace("/chat");

    saveGuestChat(messages)
      .then((id) => {
        storeGuestChat([]);
        router.replace(`/chat/${id}`);
      })
      // The free chat stays in the browser, and the account is still usable.
      .catch(() => router.replace("/chat"));
  }, [router]);

  return (
    <p className="flex flex-1 items-center justify-center gap-2 p-8 text-muted-foreground" role="status">
      <LoaderCircle className="size-4 animate-spin" aria-hidden /> Opening your chat…
    </p>
  );
}
