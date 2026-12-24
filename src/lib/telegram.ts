import { SITE_URL } from "@/lib/site";

/** Shared by every Telegram alert (diagnosis requests, website enquiries). */
const TIMEOUT_MS = 8_000;

export const adminBase = () => (process.env.ADMIN_BASE_URL || SITE_URL).replace(/\/+$/, "");
export const telegramConfigured = () => !!process.env.TELEGRAM_BOT_TOKEN && !!process.env.TELEGRAM_CHAT_ID;

/** One sendMessage call with the configured bot. true only when Telegram accepted it. Never throws; never logs the token. */
export async function postTelegram(text: string, doFetch: typeof fetch = fetch): Promise<boolean> {
  const bot = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!bot || !chat) return false;
  try {
    const res = await doFetch(`https://api.telegram.org/bot${bot}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return res.ok;
  } catch {
    return false;
  }
}
