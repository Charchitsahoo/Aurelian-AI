import "server-only";

import { getDb } from "@/lib/db";

export function dailyLimit() {
  const value = Number(process.env.DAILY_MESSAGE_LIMIT);
  return Number.isInteger(value) && value > 0 ? value : 30;
}

/** Counts one message. Returns false, without counting, once today's limit is reached. */
export async function takeDailyMessage(userId: string) {
  const day = new Date().toISOString().slice(0, 10);

  // One statement, so simultaneous requests cannot slip past the limit.
  const rows = await getDb().$queryRaw<{ count: number }[]>`
    INSERT INTO "usage" ("userId", "day", "count") VALUES (${userId}, ${day}, 1)
    ON CONFLICT ("userId", "day") DO UPDATE SET "count" = "usage"."count" + 1
    WHERE "usage"."count" < ${dailyLimit()}
    RETURNING "count"`;

  return rows.length > 0;
}

/** Gives the message back when no model could reply to it. */
export async function releaseDailyMessage(userId: string) {
  const day = new Date().toISOString().slice(0, 10);

  await getDb().usage.updateMany({
    where: { userId, day, count: { gt: 0 } },
    data: { count: { decrement: 1 } },
  });
}
