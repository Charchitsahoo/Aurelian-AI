import type { Metadata } from "next";
import Link from "next/link";

import { Brand } from "@/components/brand/brand";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Button } from "@/components/ui/button";
import { Bars } from "@/features/admin/bars";
import { getDashboard } from "@/features/admin/data";
import { device, when } from "@/features/admin/format";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

const cell = "px-3 py-2 text-left whitespace-nowrap";
const number = `${cell} text-right tabular-nums`;

export default async function AdminPage() {
  const { totals, users, days, recent } = await getDashboard();
  const cards = [
    ["Users", totals.users],
    ["New in 7 days", totals.newUsers],
    ["Active in 24 hours", totals.activeToday],
    ["Sign-ins", totals.signIns],
    ["Messages sent", totals.messages],
    ["Saved chats", totals.chats],
    ["Free-try messages", totals.guestMessages],
  ] as const;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-4 pb-12">
      <header className="flex h-16 items-center justify-between gap-2">
        <Brand />
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Button asChild variant="outline" className="rounded-full">
            <Link href="/chat">Back to chat</Link>
          </Button>
        </div>
      </header>

      <main className="space-y-8">
        <div>
          <h1 className="text-2xl font-semibold">Admin dashboard</h1>
          <p className="text-sm text-muted-foreground">
            Times are in India Standard Time. Updated {when(new Date())}. Reload for fresh numbers.
          </p>
        </div>

        <dl className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-7">
          {cards.map(([label, value]) => (
            <div key={label} className="rounded-2xl border bg-card p-4 shadow-sm">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>

        <section className="grid gap-3 lg:grid-cols-3">
          <Bars title="New users" data={days.map((d) => ({ day: d.day, value: d.joined }))} />
          <Bars title="Sign-ins" data={days.map((d) => ({ day: d.day, value: d.signIns }))} />
          <Bars title="Messages" data={days.map((d) => ({ day: d.day, value: d.messages }))} />
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Users</h2>
          <div className="overflow-x-auto rounded-2xl border bg-card shadow-sm" tabIndex={0}>
            <table className="w-full text-sm">
              <thead className="border-b text-xs text-muted-foreground">
                <tr>
                  <th className={cell}>Name</th>
                  <th className={cell}>Email</th>
                  <th className={cell}>Joined</th>
                  <th className={cell}>Last sign-in</th>
                  <th className={cell}>Last active</th>
                  <th className={number}>Sign-ins</th>
                  <th className={number}>Chats</th>
                  <th className={number}>Messages</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className={`${cell} font-medium`}>{user.name}</td>
                    <td className={cell}>{user.email}</td>
                    <td className={cell}>{when(user.joined)}</td>
                    <td className={cell}>{when(user.lastSignIn)}</td>
                    <td className={cell}>{when(user.lastActive)}</td>
                    <td className={number}>{user.signIns}</td>
                    <td className={number}>{user.chats}</td>
                    <td className={number}>{user.messages}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Latest sign-ins</h2>
          <div className="overflow-x-auto rounded-2xl border bg-card shadow-sm" tabIndex={0}>
            <table className="w-full text-sm">
              <thead className="border-b text-xs text-muted-foreground">
                <tr>
                  <th className={cell}>Date and time</th>
                  <th className={cell}>Name</th>
                  <th className={cell}>Email</th>
                  <th className={cell}>Device</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {recent.map((login) => (
                  <tr key={login.id}>
                    <td className={cell}>{when(login.createdAt)}</td>
                    <td className={cell}>{login.user.name}</td>
                    <td className={cell}>{login.user.email}</td>
                    <td className={cell}>{device(login.userAgent)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
