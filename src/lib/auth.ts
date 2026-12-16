import "server-only";

import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";

import { getDb } from "@/lib/db";

export function isGoogleConfigured() {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      process.env.BETTER_AUTH_SECRET,
  );
}

function createAuth() {
  return betterAuth({
    database: prismaAdapter(getDb(), { provider: "postgresql" }),
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID ?? "",
        clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
        prompt: "select_account",
      },
    },
    databaseHooks: {
      session: {
        create: {
          after: async (session) => {
            // Keeping the history must never stop someone signing in.
            try {
              await getDb().login.create({
                data: { userId: session.userId, userAgent: session.userAgent },
              });
            } catch (error) {
              console.error("Could not record the sign-in", error);
            }
          },
        },
      },
    },
    // Must stay last so server actions can set cookies.
    plugins: [nextCookies()],
  });
}

// Created on first use, so the build does not need any secrets.
let instance: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  instance ??= createAuth();
  return instance;
}
