import type { Metadata } from "next";
import Link from "next/link";

import { siteConfig } from "@/lib/site";

export const metadata: Metadata = { title: `Privacy · ${siteConfig.name}` };

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-2xl space-y-4 p-6 leading-relaxed">
      <h1 className="text-2xl font-semibold">Privacy note</h1>
      <p>
        {siteConfig.name} is a personal project. Do not type passwords or other sensitive
        information into it.
      </p>

      <h2 className="font-semibold">What is stored</h2>
      <p>
        Your name, email address, profile picture, sign-in sessions (including IP address and
        browser type), a history of when you signed in, your chats and how many messages you send
        each day.
      </p>

      <h2 className="font-semibold">What the administrator sees</h2>
      <p>
        The person who runs this app has a dashboard showing your name, email address, when you
        joined, signed in and were last active, your device type, and how many chats and messages
        you have. The dashboard does not show what you wrote.
      </p>

      <h2 className="font-semibold">Trying it without signing in</h2>
      <p>
        Free-try messages are sent to the model providers but not saved in this app&apos;s
        database. The chat stays in your browser, and is saved to your account only if you sign in.
        A cookie and a scrambled form of your IP address are used to count the free messages.
      </p>

      <h2 className="font-semibold">Visit statistics</h2>
      <p>
        Vercel, which hosts this app, counts page views and measures how fast pages load. This
        includes the page address, the site you came from, your country and your device and browser
        type. It does not include your messages.
      </p>

      <h2 className="font-semibold">Who else receives your messages</h2>
      <p>
        To write a reply, your message and the recent messages of that chat are sent to Google
        Gemini or, as a backup, to a free model through OpenRouter. On free tiers these providers
        may keep the text and use it to improve their products.
      </p>

      <h2 className="font-semibold">Deleting</h2>
      <p>
        Deleting a chat removes it and its messages from this app&apos;s database. It does not
        remove copies a model provider may hold. To have your account removed, ask the person who
        shared this app with you.
      </p>

      <Link href="/" className="inline-block underline underline-offset-4">
        Back to the app
      </Link>
    </main>
  );
}
