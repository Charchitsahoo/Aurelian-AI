"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Plus, X } from "lucide-react";

import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

type Props = { chatList: React.ReactNode; userMenu: React.ReactNode; children: React.ReactNode };

export function AppShell({ chatList, userMenu, children }: Props) {
  // Only matters on small screens, where the sidebar is a drawer.
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="flex h-dvh overflow-hidden">
      {open && <div className="fixed inset-0 z-10 bg-black/50 md:hidden" onClick={close} />}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-20 flex w-72 flex-col border-r bg-card transition-[translate,visibility] md:visible md:static md:w-64 md:translate-x-0",
          open ? "translate-x-0" : "invisible -translate-x-full",
        )}
      >
        <div className="space-y-3 p-3">
          <div className="flex h-8 items-center justify-between px-1">
            <span className="font-semibold tracking-tight">{siteConfig.name}</span>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Close sidebar" onClick={close}>
              <X />
            </Button>
          </div>
          <Button asChild className="w-full">
            <Link href="/" onClick={close}>
              <Plus /> New chat
            </Link>
          </Button>
        </div>

        <nav
          aria-label="Chat history"
          className="flex-1 overflow-y-auto px-2"
          // Choosing a chat closes the drawer on small screens.
          onClick={(event) => (event.target as Element).closest("a") && close()}
        >
          <h2 className="mb-2 px-2 text-xs font-medium text-muted-foreground">Your chats</h2>
          {chatList}
        </nav>

        <div className="p-3">
          {userMenu}
          <Link
            href="/privacy"
            className="mt-2 block text-center text-xs text-muted-foreground underline-offset-4 hover:underline"
          >
            Privacy
          </Link>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-3">
          <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open sidebar" onClick={() => setOpen(true)}>
            <Menu />
          </Button>
          <div className="ml-auto">
            <ThemeToggle />
          </div>
        </header>
        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
