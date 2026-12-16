import { Welcome } from "@/features/chat/components/welcome";
import { requireUser } from "@/lib/session";

export default async function NewChatPage() {
  const user = await requireUser();
  return <Welcome name={user.name} />;
}
