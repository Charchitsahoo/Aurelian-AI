import Image from "next/image";
import Link from "next/link";
import { ArrowRight, History, Layers, Zap } from "lucide-react";

import { Brand } from "@/components/brand/brand";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { photoPage, type PhotoInfo } from "@/features/landing/commons";
import { Photo } from "@/features/landing/photo";
import { Reveal } from "@/features/landing/reveal";
import { Skyline } from "@/features/landing/skyline";
import { getUser } from "@/lib/session";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

const stops: { icon: typeof Zap; place: string; title: string; text: string; photo: PhotoInfo }[] = [
  {
    icon: Zap,
    place: "Castle Rock",
    title: "Answers that arrive as you read",
    text: "Replies stream in word by word, with headings, lists, tables and code laid out properly.",
    photo: {
      file: "Castle Rock Edinburgh.jpg",
      alt: "Edinburgh Castle on its rock, seen from Princes Street Gardens",
      author: "Scglossop1",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    },
  },
  {
    icon: History,
    place: "Calton Hill",
    title: "Every conversation, where you left it",
    text: "Your chats are saved and private to you. Reopen them, star the good ones, or delete them.",
    photo: {
      file: "View Of Edinburgh From Calton Hill Scotland United Kingdom (104800359).jpeg",
      alt: "Edinburgh at dusk from Calton Hill, with the Dugald Stewart Monument",
      author: "Giuseppe Milo",
      license: "CC BY 3.0",
      licenseUrl: "https://creativecommons.org/licenses/by/3.0/",
    },
  },
  {
    icon: Layers,
    place: "Victoria Street",
    title: "Pick a model, with a backup ready",
    text: "Choose between Gemini and OpenRouter models. If one is busy, the next one answers.",
    photo: {
      file: "Victoria Street in Edinburgh, Scotland, United Kingdom - 50436347402.jpg",
      alt: "The curved, colourful shopfronts of Victoria Street",
      author: "Ralf Steinberger",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/",
    },
  },
];

const steps = [
  { title: "Sign in", text: "Use your Google account. There is no password to create." },
  { title: "Ask", text: "Type a question, or start from one of the suggestions." },
  { title: "Keep", text: "Star the answers worth returning to." },
];

export default async function LandingPage() {
  const user = await getUser();
  const start = user ? "/chat" : "/sign-in";

  return (
    <div className="flex flex-1 flex-col overflow-x-clip">
      <header className="sticky top-0 z-20 border-b glass">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
          <Brand />
          <div className="flex items-center gap-1">
            <ThemeToggle />
            <Button asChild className="rounded-full">
              <Link href={start}>{user ? "Open app" : "Sign in"}</Link>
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

        <section id="tour" className="mx-auto flex max-w-6xl scroll-mt-20 flex-col gap-24 px-4 py-24">
          <Reveal className="text-center">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">A walk through the city</h2>
            <p className="mt-3 text-muted-foreground">Three stops, three things the app does well.</p>
          </Reveal>
          {stops.map(({ icon: Icon, place, title, text, photo }, i) => (
            <article key={place} className="grid items-center gap-8 md:grid-cols-2 md:gap-14">
              <Reveal className={cn(i % 2 === 1 && "md:order-last")}>
                <Photo {...photo} />
              </Reveal>
              <Reveal delay={150}>
                <span className="grid size-12 place-items-center rounded-2xl bg-accent text-primary">
                  <Icon aria-hidden />
                </span>
                <p className="mt-5 text-sm font-medium tracking-widest text-primary uppercase">{place}</p>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{title}</h3>
                <p className="mt-3 text-lg text-muted-foreground">{text}</p>
              </Reveal>
            </article>
          ))}
        </section>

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
                  {user ? "Back to your chats" : "Get started free"} <ArrowRight />
                </Link>
              </Button>
              <p className="text-sm text-muted-foreground">A daily message limit applies.</p>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="mx-auto w-full max-w-6xl space-y-2 px-4 py-8 text-xs text-muted-foreground">
        <p>
          Photos from Wikimedia Commons, shown resized and cropped:{" "}
          {stops.map(({ place, photo }, i) => (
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
