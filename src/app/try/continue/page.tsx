import { ContinueChat } from "@/features/guest/continue-chat";
import { requireUser } from "@/lib/session";

export default async function ContinuePage() {
  await requireUser();
  return <ContinueChat />;
}
