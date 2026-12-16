import Link from "next/link";
import { redirect } from "next/navigation";
import { History, MessagesSquare, Zap } from "lucide-react";

import { Brand } from "@/components/brand/brand";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { GoogleButton } from "@/features/auth/components/google-button";
import { isGoogleConfigured } from "@/lib/auth";
import { getUser } from "@/lib/session";
import { siteConfig } from "@/lib/site";

const features = [
  { icon: Zap, title: "Live replies", text: "Answers appear as they are written." },
  { icon: MessagesSquare, title: "Choose a model", text: "Pick the model that suits the question." },
  { icon: History, title: "Saved history", text: "Return to any past conversation." },
];

export default async function SignInPage() {
  if (await getUser()) redirect("/chat");
  const configured = isGoogleConfigured();

  return (
    <div className="backdrop flex flex-1 flex-col md:p-4">
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col bg-card px-6 md:rounded-[2rem] md:shadow-2xl">
      <header className="flex h-16 items-center justify-between">
        <Brand />
        <ThemeToggle />
      </header>

      <main className="flex flex-1 flex-col items-center justify-center gap-10 py-16 text-center">
        <div className="space-y-4">
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Ask anything. Get answers fast.
          </h1>
          <p className="mx-auto max-w-md text-lg text-pretty text-muted-foreground">
            {siteConfig.description}
          </p>
        </div>

        <div className="flex flex-col items-center gap-2">
          <GoogleButton disabled={!configured} />
          <Link href="/try" className="text-sm underline underline-offset-4">
            Or try 2 messages without signing in
          </Link>
          {!configured && (
            <p className="text-sm text-muted-foreground">
              Sign-in is not set up yet. Add the Google keys to your environment.
            </p>
          )}
        </div>

        <ul className="grid w-full gap-4 text-left sm:grid-cols-3">
          {features.map(({ icon: Icon, title, text }) => (
            <li key={title} className="rounded-2xl border bg-card p-5 shadow-sm">
              <Icon className="mb-3 size-5 text-primary" aria-hidden />
              <h2 className="font-medium">{title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{text}</p>
            </li>
          ))}
        </ul>
      </main>

      <footer className="py-4 text-center text-sm text-muted-foreground">
        <Link href="/privacy" className="underline underline-offset-4 hover:text-foreground">
          Privacy
        </Link>
      </footer>
    </div>
    </div>
  );
}
