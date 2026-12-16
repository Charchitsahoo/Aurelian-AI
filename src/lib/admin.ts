import "server-only";

import { notFound } from "next/navigation";

import { requireUser } from "@/lib/session";

/** The only account that can open the dashboard, set in the environment. */
export function isAdmin(user: { email: string; emailVerified: boolean }) {
  const admin = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  // Google must have confirmed the address, so typing it elsewhere is not enough.
  return Boolean(admin) && user.emailVerified && user.email.toLowerCase() === admin;
}

/** Everyone else gets "page not found", so the dashboard is not advertised. */
export async function requireAdmin() {
  const user = await requireUser();
  if (!isAdmin(user)) notFound();
  return user;
}
