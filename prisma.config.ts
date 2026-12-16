import "dotenv/config";
import { defineConfig } from "prisma/config";

// Migrations need a direct connection, so drop Neon's "-pooler" from the host.
// A sleeping free database can take a while to wake, so wait up to 30 seconds.
function migrationUrl(value: string | undefined) {
  if (!value) return "";

  const url = new URL(value.replace("-pooler.", "."));
  url.searchParams.set("connect_timeout", "30");
  return url.toString();
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: migrationUrl(process.env.DATABASE_URL) },
});
