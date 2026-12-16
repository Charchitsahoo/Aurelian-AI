import { UserMenu } from "@/features/auth/components/user-menu";
import { AppShell } from "@/features/chat/components/app-shell";
import { ChatList } from "@/features/chat/components/chat-list";
import { isAdmin } from "@/lib/admin";
import { getDb } from "@/lib/db";
import { requireUser } from "@/lib/session";

export default async function ChatLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const chats = await getDb().chat.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    select: { id: true, title: true, favorite: true },
    take: 100,
  });

  return (
    <AppShell
      isAdmin={isAdmin(user)}
      chatList={<ChatList chats={chats} />}
      userMenu={<UserMenu name={user.name} email={user.email} />}
    >
      {children}
    </AppShell>
  );
}
