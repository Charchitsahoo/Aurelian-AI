import "server-only";

import { requireAdmin } from "@/lib/admin";
import { getDb } from "@/lib/db";

export const DAYS = 14;

export type UserRow = {
  id: string;
  name: string;
  email: string;
  joined: Date;
  lastSignIn: Date | null;
  lastActive: Date | null;
  signIns: number;
  chats: number;
  messages: number;
};

export type DayRow = { day: string; joined: number; signIns: number; messages: number };

type Totals = {
  users: number;
  newUsers: number;
  activeToday: number;
  chats: number;
  messages: number;
  signIns: number;
  guestMessages: number;
};

/** Numbers for the dashboard. Chat titles and message text are never read. */
export async function getDashboard() {
  // Checked here too, so this data cannot be read by calling it from another page.
  await requireAdmin();
  const db = getDb();

  const [totals, users, days, recent] = await Promise.all([
    db.$queryRaw<Totals[]>`
      SELECT
        (SELECT count(*) FROM "user")::int AS "users",
        (SELECT count(*) FROM "user" WHERE "createdAt" > (now() AT TIME ZONE 'UTC') - interval '7 days')::int AS "newUsers",
        (SELECT count(*) FROM (
          SELECT "userId" FROM "login" WHERE "createdAt" > (now() AT TIME ZONE 'UTC') - interval '24 hours'
          UNION
          SELECT c."userId" FROM "message" m JOIN "chat" c ON c."id" = m."chatId"
          WHERE m."createdAt" > (now() AT TIME ZONE 'UTC') - interval '24 hours'
        ) AS a)::int AS "activeToday",
        (SELECT count(*) FROM "chat")::int AS "chats",
        (SELECT coalesce(sum("count"), 0) FROM "usage")::int AS "messages",
        (SELECT count(*) FROM "login")::int AS "signIns",
        (SELECT coalesce(sum("count"), 0) FROM "guest_usage" WHERE "key" LIKE 'all:%')::int AS "guestMessages"`,
    db.$queryRaw<UserRow[]>`
      SELECT u."id", u."name", u."email", u."createdAt" AS "joined",
        l."lastSignIn",
        -- GREATEST skips missing values.
        GREATEST(l."lastSignIn", s."seen", c."seen") AS "lastActive",
        coalesce(l."signIns", 0)::int AS "signIns",
        coalesce(c."chats", 0)::int AS "chats",
        coalesce(g."messages", 0)::int AS "messages"
      FROM "user" u
      LEFT JOIN (SELECT "userId", max("createdAt") AS "lastSignIn", count(*) AS "signIns" FROM "login" GROUP BY 1) l ON l."userId" = u."id"
      LEFT JOIN (SELECT "userId", max("updatedAt") AS "seen" FROM "session" GROUP BY 1) s ON s."userId" = u."id"
      LEFT JOIN (SELECT "userId", max("updatedAt") AS "seen", count(*) AS "chats" FROM "chat" GROUP BY 1) c ON c."userId" = u."id"
      LEFT JOIN (SELECT "userId", sum("count") AS "messages" FROM "usage" GROUP BY 1) g ON g."userId" = u."id"
      ORDER BY "lastActive" DESC NULLS LAST, u."createdAt" DESC
      LIMIT 500`,
    // Times are stored in UTC. Days here are Indian days, except message counts,
    // which are kept per UTC day for the daily limit.
    db.$queryRaw<DayRow[]>`
      WITH d AS (
        SELECT ((now() AT TIME ZONE 'Asia/Kolkata')::date - n) AS "day"
        FROM generate_series(0, ${DAYS - 1}::int) AS n
      )
      SELECT to_char(d."day", 'YYYY-MM-DD') AS "day",
        (SELECT count(*) FROM "user" WHERE ("createdAt" + interval '330 minutes')::date = d."day")::int AS "joined",
        (SELECT count(*) FROM "login" WHERE ("createdAt" + interval '330 minutes')::date = d."day")::int AS "signIns",
        (SELECT coalesce(sum("count"), 0) FROM "usage" WHERE "usage"."day" = to_char(d."day", 'YYYY-MM-DD'))::int AS "messages"
      FROM d ORDER BY d."day"`,
    db.login.findMany({
      orderBy: { createdAt: "desc" },
      take: 50,
      select: { id: true, createdAt: true, userAgent: true, user: { select: { name: true, email: true } } },
    }),
  ]);

  return { totals: totals[0], users, days, recent };
}
