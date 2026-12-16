// Remembers, in this tab only, that a new chat still needs its first reply. This stops a
// reload from asking for the same reply a second time.
const key = (chatId: string) => `ask:${chatId}`;

export function askOnArrival(chatId: string) {
  sessionStorage.setItem(key(chatId), "1");
}

export function shouldAskNow(chatId: string) {
  const asked = sessionStorage.getItem(key(chatId)) !== null;
  sessionStorage.removeItem(key(chatId));
  return asked;
}
