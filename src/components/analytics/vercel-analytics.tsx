"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

/** Reports every chat as the same page, so chat ids are not sent to the reports. */
const hideChatId = <T extends { url: string }>(event: T): T => ({
  ...event,
  url: event.url.replace(/\/chat\/[^/?#]+/, "/chat/[chatId]"),
});

/** Page views and page speed, shown in the Vercel dashboard. */
export function VercelAnalytics() {
  return (
    <>
      <Analytics beforeSend={hideChatId} />
      <SpeedInsights beforeSend={hideChatId} />
    </>
  );
}
