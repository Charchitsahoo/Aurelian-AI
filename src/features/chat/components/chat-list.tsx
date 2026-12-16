"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Star, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { deleteChat, setFavorite } from "@/features/chat/actions";
import { cn } from "@/lib/utils";

export type ChatSummary = { id: string; title: string; favorite: boolean };

const tabs = ["Recent", "Favorite"] as const;

// Always visible on touch screens, on hover or keyboard focus with a mouse.
const action = "size-7 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100";

export function ChatList({ chats }: { chats: ChatSummary[] }) {
  const pathname = usePathname();
  const [tab, setTab] = useState<(typeof tabs)[number]>("Recent");
  const [saving, startSaving] = useTransition();
  const shown = tab === "Recent" ? chats : chats.filter((chat) => chat.favorite);

  function remove({ id, title }: ChatSummary) {
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    startSaving(() => deleteChat(id, pathname === `/chat/${id}`));
  }

  return (
    <>
      <div className="flex shrink-0 rounded-full bg-muted p-1">
        {tabs.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={tab === name}
            onClick={() => setTab(name)}
            className={cn(
              "flex-1 cursor-pointer rounded-full py-1.5 text-sm text-muted-foreground outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
              tab === name && "bg-card font-medium text-foreground shadow-sm dark:bg-white/15",
            )}
          >
            {name}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="px-2 text-sm text-muted-foreground">
          {tab === "Recent" ? "No chats yet." : "Star a chat to keep it here."}
        </p>
      ) : (
        <ul className="min-h-0 flex-1 space-y-0.5 overflow-y-auto">
          {shown.map((chat) => {
            const current = pathname === `/chat/${chat.id}`;
            return (
              <li
                key={chat.id}
                className={cn(
                  "group flex items-center rounded-xl pr-1 text-muted-foreground hover:bg-card/70 hover:text-foreground",
                  current && "bg-card text-foreground shadow-sm dark:bg-white/10",
                )}
              >
                <Link
                  href={`/chat/${chat.id}`}
                  aria-current={current ? "page" : undefined}
                  title={chat.title}
                  className="min-w-0 flex-1 truncate rounded-xl px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {chat.title}
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`${chat.favorite ? "Remove from" : "Add to"} favorites: ${chat.title}`}
                  aria-pressed={chat.favorite}
                  disabled={saving}
                  className={action}
                  onClick={() => startSaving(() => setFavorite(chat.id, !chat.favorite))}
                >
                  <Star className={cn(chat.favorite && "fill-current text-primary")} />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Delete ${chat.title}`}
                  disabled={saving}
                  className={action}
                  onClick={() => remove(chat)}
                >
                  <Trash2 />
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
