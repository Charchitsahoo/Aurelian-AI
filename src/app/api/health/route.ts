import { connection } from "next/server";

import { getDb } from "@/lib/db";

export async function GET() {
  await connection();

  try {
    const users = await getDb().user.count();
    return Response.json({ database: "connected", users });
  } catch (error) {
    console.error("Database check failed:", error);
    return Response.json({ database: "unreachable" }, { status: 503 });
  }
}
