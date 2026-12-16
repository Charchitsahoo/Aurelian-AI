import { UserMenu } from "@/features/auth/components/user-menu";
import { AppShell } from "@/features/chat/components/app-shell";
import { requireUser } from "@/lib/session";

export default async function ChatLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <AppShell userMenu={<UserMenu name={user.name} email={user.email} />}>{children}</AppShell>
  );
}
