import "server-only";

import { createHmac } from "node:crypto";

import { getDb } from "@/lib/db";

import { GUEST_LIMIT } from "./limits";

/** Cookies can be cleared, so one address also has a daily cap. Shared networks need some room. */
const PER_ADDRESS = 6;

function perDay() {
  const value = Number(process.env.GUEST_DAILY_LIMIT);
  return Number.isInteger(value) && value > 0 ? value : 100;
}

async function take(key: string, limit: number) {
  // One statement, so simultaneous requests cannot slip past the limit.
  const rows = await getDb().$queryRaw<{ count: number }[]>`
    INSERT INTO "guest_usage" ("key", "count") VALUES (${key}, 1)
    ON CONFLICT ("key") DO UPDATE SET "count" = "guest_usage"."count" + 1, "updatedAt" = now()
    WHERE "guest_usage"."count" < ${limit}
    RETURNING "count"`;
  return rows.length > 0;
}

async function release(keys: string[]) {
  await getDb().guestUsage.updateMany({
    where: { key: { in: keys }, count: { gt: 0 } },
    data: { count: { decrement: 1 } },
  });
}

/** Counts one free message. Returns a way to give it back, or null when none are left. */
export async function takeGuestMessage(guestId: string, address: string) {
  const day = new Date().toISOString().slice(0, 10);
  // Only a keyed hash of the address is kept.
  const hashed = createHmac("sha256", process.env.BETTER_AUTH_SECRET!).update(address).digest("hex").slice(0, 32);
  const limits = [
    [`guest:${guestId}`, GUEST_LIMIT],
    [`ip:${day}:${hashed}`, PER_ADDRESS],
    [`all:${day}`, perDay()],
  ] as const;

  const taken: string[] = [];
  for (const [key, limit] of limits) {
    if (await take(key, limit)) taken.push(key);
    else {
      await release(taken);
      return null;
    }
  }
  return () => release(taken);
}

export async function guestMessagesLeft(guestId: string | undefined) {
  if (!guestId) return GUEST_LIMIT;
  const row = await getDb().guestUsage.findUnique({ where: { key: `guest:${guestId}` } });
  return Math.max(0, GUEST_LIMIT - (row?.count ?? 0));
}
