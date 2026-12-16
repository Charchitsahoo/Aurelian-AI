import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { GuestChat } from "@/features/guest/guest-chat";
import { guestMessagesLeft } from "@/features/guest/usage";
import { getUser } from "@/lib/session";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = { title: `Try ${siteConfig.name} free` };

export default async function TryPage() {
  if (await getUser()) redirect("/try/continue");
  const guestId = (await cookies()).get("guest")?.value;

  return <GuestChat initialLeft={await guestMessagesLeft(guestId)} />;
}
