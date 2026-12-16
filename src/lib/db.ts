import "server-only";

import { neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import ws from "ws";

import { PrismaClient } from "@/generated/prisma/client";

// Neon over WebSockets (port 443): works on networks that block port 5432.
neonConfig.webSocketConstructor ??= ws;

function createClient() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is missing. Add it to your .env file.");
  }

  return new PrismaClient({ adapter: new PrismaNeon({ connectionString: url }) });
}

// Reuse one client while the dev server hot-reloads.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export function getDb() {
  globalForPrisma.prisma ??= createClient();
  return globalForPrisma.prisma;
}
