"use client";

import { useState } from "react";
import { LoaderCircle, LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";

export function UserMenu({ name, email }: { name: string; email: string }) {
  const [leaving, setLeaving] = useState(false);
  const [failed, setFailed] = useState(false);

  async function signOut() {
    setLeaving(true);
    setFailed(false);
    try {
      const { error } = await authClient.signOut();
      if (error) throw error;
      // One full page load, which also drops everything held for this user.
      window.location.replace("/");
    } catch {
      setLeaving(false);
      setFailed(true);
    }
  }

  return (
    <div className="flex items-center gap-2 rounded-2xl border bg-card p-3 text-left shadow-sm">
      <div className="min-w-0 flex-1" aria-live="polite">
        <p className="truncate text-sm font-medium">{leaving ? "Signing out…" : name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {failed ? "Could not sign out. Try again." : email}
        </p>
      </div>
      <Button variant="ghost" size="icon" aria-label="Sign out" disabled={leaving} onClick={signOut}>
        {leaving ? <LoaderCircle className="animate-spin" /> : <LogOut />}
      </Button>
    </div>
  );
}
