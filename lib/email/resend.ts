import "server-only";
import { Resend } from "resend";

let client: Resend | null | undefined;

function getResend(): Resend | null {
  if (client !== undefined) return client;
  const key = process.env.RESEND_API_KEY;
  client = key ? new Resend(key) : null;
  return client;
}

type Email = {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
};

/**
 * Sends one email through Resend. Without a verified sending domain, Resend
 * only delivers to the Resend account's own address, so EMAIL_FROM stays on
 * onboarding@resend.dev until a domain is verified.
 */
export async function sendEmail({ to, subject, html, text, replyTo }: Email) {
  const resend = getResend();
  if (!resend) {
    if (process.env.NODE_ENV !== "production") {
      // Local development without RESEND_API_KEY: print instead of sending.
      console.info(`[email] RESEND_API_KEY is not set. Would send "${subject}" to ${to}:\n${text}`);
      return;
    }
    throw new Error("RESEND_API_KEY is not set.");
  }
  const from = process.env.EMAIL_FROM || "Mountain High <onboarding@resend.dev>";
  const { error } = await resend.emails.send({ from, to, subject, html, text, replyTo });
  if (error) throw new Error(`Resend could not send "${subject}": ${error.message}`);
}
