import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Brand } from "@/components/brand/brand";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { photoPage } from "@/features/landing/commons";
import { Reveal } from "@/features/landing/reveal";
import { Skyline } from "@/features/landing/skyline";
import { stops } from "@/features/landing/stops";
import { Walk } from "@/features/landing/walk";
import { getUser } from "@/lib/session";
import { siteConfig } from "@/lib/site";

const steps = [
  { title: "Sign in", text: "Use your Google account. There is no password to create." },
  { title: "Ask", text: "Type a question, or start from one of the suggestions." },
  { title: "Keep", text: "Star the answers worth returning to." },
];

export default async function LandingPage() {
  const user = await getUser();
  const start = user ? "/chat" : "/try";

  return (
    <div className="flex flex-1 flex-col overflow-x-clip">
      <header className="sticky top-0 z-20 border-b glass">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <Brand />
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Button asChild className="rounded-full">
              <Link href={user ? "/chat" : "/sign-in"}>{user ? "Open app" : "Sign in"}</Link>
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className="scene relative bg-linear-to-b from-(--sky-top) to-(--sky-bottom)">
          <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center gap-5 px-4 pt-14 text-center">
            <Image src="/logo.png" alt="" width={120} height={120} priority className="float drop-shadow-xl" />
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
              Bright answers for curious minds
            </h1>
            <p className="max-w-xl text-lg text-pretty">
              {siteConfig.name} is an AI chat app with live replies and saved history, inspired by
              the skyline of Edinburgh.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button asChild size="lg" className="rounded-full">
                <Link href={start}>
                  Start chatting <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full bg-card/70">
                <a href="#tour">Take the tour</a>
              </Button>
            </div>
          </div>
          <Skyline />
        </section>

        <div className="px-4 py-20 text-center">
          <Reveal>
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">A walk through the city</h2>
            <p className="mt-3 text-muted-foreground">Keep scrolling. Your guide will show you around.</p>
          </Reveal>
        </div>
        <Walk />

        <section className="backdrop px-4 py-24">
          <div className="mx-auto max-w-4xl">
            <Reveal className="text-center">
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Three steps to your first answer</h2>
            </Reveal>
            <ol className="mt-12 grid gap-5 md:grid-cols-3">
              {steps.map((step, i) => (
                <li key={step.title}>
                  <Reveal delay={i * 150} className="h-full">
                    <div className="h-full rounded-3xl border bg-card p-6 shadow-lg">
                      <span className="grid size-10 place-items-center rounded-full bg-primary font-semibold text-primary-foreground">
                        {i + 1}
                      </span>
                      <h3 className="mt-4 text-xl font-semibold">{step.title}</h3>
                      <p className="mt-2 text-muted-foreground">{step.text}</p>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>
            <Reveal className="mt-16 flex flex-col items-center gap-5 text-center">
              <Image src="/logo.png" alt="" width={88} height={88} className="float" />
              <Button asChild size="lg" className="rounded-full">
                <Link href={start}>
                  {user ? "Back to your chats" : "Try it free"} <ArrowRight />
                </Link>
              </Button>
              <p className="text-sm text-muted-foreground">Two messages free without signing in. A daily limit applies after that.</p>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-6xl space-y-2 px-4 py-8 text-xs text-muted-foreground">
        <p>
          Photos from Wikimedia Commons, shown resized and cropped:{" "}
          {stops.flatMap(({ place, photo }) => (photo ? [{ place, photo }] : [])).map(({ place, photo }, i) => (
            <span key={place}>
              {i > 0 && "; "}
              <a href={photoPage(photo.file)} className="underline">{place}</a> by {photo.author},{" "}
              <a href={photo.licenseUrl} className="underline">{photo.license}</a>
            </span>
          ))}
          .
        </p>
        <Link href="/privacy" className="underline">Privacy</Link>
      </footer>
    </div>
  );
}
