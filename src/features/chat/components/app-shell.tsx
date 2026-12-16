"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Menu, Plus, X } from "lucide-react";

import { Brand } from "@/components/brand/brand";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { ModelSelect } from "@/features/models/components/model-select";
import { cn } from "@/lib/utils";

type Props = { chatList: React.ReactNode; userMenu: React.ReactNode; children: React.ReactNode; isAdmin: boolean };

export function AppShell({ chatList, userMenu, children, isAdmin }: Props) {
  // `open` is the drawer on small screens. `collapsed` hides the sidebar on wide ones.
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="backdrop flex h-dvh overflow-hidden md:p-4">
      <div className="glass flex min-w-0 flex-1 overflow-hidden md:rounded-[2rem] md:border md:p-2 md:shadow-2xl">
        {/* The chat canvas. */}
        <div className="flex min-w-0 flex-1 flex-col bg-card md:rounded-3xl md:shadow-sm">
          <header className="flex h-16 shrink-0 items-center justify-between gap-2 px-4">
            <Brand />
            <div className="flex items-center gap-1">
              <ThemeToggle />
              <Button
                variant="outline"
                size="icon"
                className="hidden rounded-full bg-muted md:inline-flex"
                aria-label={collapsed ? "Show sidebar" : "Hide sidebar"}
                aria-expanded={!collapsed}
                onClick={() => setCollapsed(!collapsed)}
              >
                {collapsed ? <ChevronLeft /> : <ChevronRight />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                aria-label="Open sidebar"
                onClick={() => setOpen(true)}
              >
                <Menu />
              </Button>
            </div>
          </header>
          <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</main>
        </div>

        {open && <div className="fixed inset-0 z-10 bg-black/40 md:hidden" onClick={close} />}

        <aside
          className={cn(
            "fixed inset-y-0 right-0 z-20 flex w-72 flex-col gap-6 bg-card p-4 shadow-2xl transition-[translate,visibility]",
            "md:visible md:static md:translate-x-0 md:bg-transparent md:shadow-none",
            open ? "translate-x-0" : "invisible translate-x-full",
            collapsed && "md:hidden",
          )}
        >
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium">AI Model</h2>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Close sidebar" onClick={close}>
                <X />
              </Button>
            </div>
            <ModelSelect />
          </section>

          <Button asChild variant="outline" className="w-full rounded-full bg-card shadow-sm">
            <Link href="/chat" onClick={close}>
              <Plus /> New chat
            </Link>
          </Button>

          <nav
            aria-label="Chat history"
            className="flex min-h-0 flex-1 flex-col gap-3"
            // Choosing a chat closes the drawer on small screens.
            onClick={(event) => (event.target as Element).closest("a") && close()}
          >
            <h2 className="text-lg font-medium">Conversations</h2>
            {chatList}
          </nav>

          <div>
            {userMenu}
            <p className="mt-2 flex justify-center gap-4 text-xs text-muted-foreground">
              {isAdmin && (
                <Link href="/admin" className="underline-offset-4 hover:underline">
                  Admin dashboard
                </Link>
              )}
              <Link href="/privacy" className="underline-offset-4 hover:underline">
                Privacy
              </Link>
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
