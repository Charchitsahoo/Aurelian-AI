"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const router = useRouter();

  // Fetches the page's data again, then draws it afresh.
  function retry() {
    startTransition(() => {
      router.refresh();
      reset();
    });
  }

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center" role="alert">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="text-muted-foreground">Please try again in a moment.</p>
      <Button onClick={retry}>Try again</Button>
    </div>
  );
}
