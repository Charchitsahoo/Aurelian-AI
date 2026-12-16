import { connection } from "next/server";

import { getDb } from "@/lib/db";

// Reports only whether each setting exists. Secret values are never returned.
function authSettings(requestUrl: string) {
  const names = [
    "BETTER_AUTH_SECRET",
    "BETTER_AUTH_URL",
    "GOOGLE_CLIENT_ID",
    "GOOGLE_CLIENT_SECRET",
  ];
  const baseUrl = process.env.BETTER_AUTH_URL;
  const openedAt = new URL(requestUrl).origin;

  let expectedAt: string | null = null;
  try {
    if (baseUrl) expectedAt = new URL(baseUrl).origin;
  } catch {
    // Left as null: the value is not a full address such as https://name.vercel.app
  }

  return {
    missing: names.filter((name) => !process.env[name]),
    addressMatches: expectedAt === openedAt,
    openedAt,
    redirectUriForGoogle: expectedAt ? `${expectedAt}/api/auth/callback/google` : null,
  };
}

function aiKeys() {
  return {
    gemini: Boolean(process.env.GOOGLE_GENERATIVE_AI_API_KEY),
    openrouter: Boolean(process.env.OPENROUTER_API_KEY),
  };
}

export async function GET(request: Request) {
  await connection();
  const auth = authSettings(request.url);
  const ai = aiKeys();

  try {
    const users = await getDb().user.count();
    return Response.json({ database: "connected", users, auth, ai });
  } catch (error) {
    console.error("Database check failed:", error);
    return Response.json({ database: "unreachable", auth, ai }, { status: 503 });
  }
}
