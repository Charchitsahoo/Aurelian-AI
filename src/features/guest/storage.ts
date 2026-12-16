import { GUEST_STORAGE_KEY } from "./limits";

export type GuestMessage = { role: "user" | "assistant"; text: string; model?: string };

// The browser may refuse storage (private mode, settings). The chat still works without it.
export function loadGuestChat(): GuestMessage[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(GUEST_STORAGE_KEY) ?? "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function storeGuestChat(messages: GuestMessage[]) {
  try {
    if (messages.length) localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(messages));
    else localStorage.removeItem(GUEST_STORAGE_KEY);
  } catch {}
}
