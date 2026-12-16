const dateTime = new Intl.DateTimeFormat("en-IN", {
  timeZone: "Asia/Kolkata",
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: true,
});

export const when = (date: Date | null) => (date ? dateTime.format(date) : "—");

const dayMonth = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

/** "2026-12-16" becomes "16 Dec". */
export const shortDay = (day: string) => dayMonth.format(new Date(day));

const browsers = [["Edg", "Edge"], ["OPR", "Opera"], ["Firefox", "Firefox"], ["Chrome", "Chrome"], ["Safari", "Safari"]];
const systems = [["Android", "Android"], ["iPhone", "iPhone"], ["iPad", "iPad"], ["Windows", "Windows"], ["Mac OS", "Mac"], ["Linux", "Linux"]];

/** A rough "browser on system" from the user agent. */
export function device(agent: string | null) {
  if (!agent) return "Unknown";
  const find = (list: string[][]) => list.find(([key]) => agent.includes(key))?.[1];
  return `${find(browsers) ?? "Other browser"} on ${find(systems) ?? "unknown system"}`;
}
