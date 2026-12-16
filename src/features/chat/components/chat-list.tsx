"use client";

import { useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageSquare, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { deleteChat } from "@/features/chat/actions";
import { cn } from "@/lib/utils";

export type ChatSummary = { id: string; title: string };

export function ChatList({ chats }: { chats: ChatSummary[] }) {
  const pathname = usePathname();
  const [deleting, startDelete] = useTransition();

  function remove({ id, title }: ChatSummary) {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    startDelete(() => deleteChat(id, pathname === `/chat/${id}`));
  }

  if (chats.length === 0) {
    return (
      <p className="flex items-center gap-2 px-2 text-sm text-muted-foreground">
        <MessageSquare className="size-4" aria-hidden /> No chats yet.
      </p>
    );
  }

  return (
    <ul className="space-y-1 pb-2">
      {chats.map((chat) => {
        const current = pathname === `/chat/${chat.id}`;
        return (
          <li
            key={chat.id}
            className={cn("group flex items-center rounded-md hover:bg-accent", current && "bg-accent")}
          >
            <Link
              href={`/chat/${chat.id}`}
              aria-current={current ? "page" : undefined}
              title={chat.title}
              className="min-w-0 flex-1 truncate rounded-md px-2 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {chat.title}
            </Link>
            {/* Always visible on touch screens, on hover or keyboard focus with a mouse. */}
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Delete ${chat.title}`}
              disabled={deleting}
              className="md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
              onClick={() => remove(chat)}
            >
              <Trash2 />
            </Button>
          </li>
        );
      })}
    </ul>
  );
}
