import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { magicLink } from "better-auth/plugins/magic-link";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import * as authSchema from "@/db/schema/auth";
import { isAllowedEmail } from "./allowlist";
import { sendEmail } from "@/lib/email/resend";
import { magicLinkEmail } from "@/lib/email/templates";

const MAGIC_LINK_MINUTES = 10;

function createAuth() {
  const baseURL = process.env.BETTER_AUTH_URL;
  const googleId = process.env.GOOGLE_CLIENT_ID;
  const googleSecret = process.env.GOOGLE_CLIENT_SECRET;

  return betterAuth({
    appName: "Mountain High admin",
    baseURL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(getDb(), { provider: "pg", schema: authSchema }),

    // No passwords and no public sign-up: Google or an emailed link, and only
    // for the addresses in ADMIN_EMAILS (enforced by the hooks below).
    emailAndPassword: { enabled: false },
    socialProviders:
      googleId && googleSecret
        ? { google: { clientId: googleId, clientSecret: googleSecret, prompt: "select_account" } }
        : {},
    account: { accountLinking: { enabled: true, trustedProviders: ["google"] } },

    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // refreshed at most once a day
    },

    rateLimit: {
      enabled: true,
      storage: "database",
      window: 60,
      max: 60,
      customRules: {
        "/sign-in/magic-link": { window: 300, max: 3 },
        "/sign-in/social": { window: 60, max: 10 },
        "/magic-link/verify": { window: 60, max: 10 },
      },
    },

    advanced: {
      // Secure (HTTPS-only) cookies whenever the site runs on HTTPS. Session
      // cookies are always httpOnly and SameSite=Lax.
      useSecureCookies: baseURL ? baseURL.startsWith("https://") : process.env.NODE_ENV === "production",
    },

    databaseHooks: {
      user: {
        create: {
          // Refuse to create an account for anyone not on the list, so a
          // stranger who signs in with Google never gets a user row.
          before: async (user) => (isAllowedEmail(user.email) ? undefined : false),
        },
      },
      session: {
        create: {
          // Checked again on every sign-in: removing an address from
          // ADMIN_EMAILS locks that person out even though their row exists.
          before: async (session) => {
            const [row] = await getDb()
              .select({ email: authSchema.user.email })
              .from(authSchema.user)
              .where(eq(authSchema.user.id, session.userId))
              .limit(1);
            return isAllowedEmail(row?.email) ? undefined : false;
          },
        },
      },
    },

    plugins: [
      magicLink({
        expiresIn: MAGIC_LINK_MINUTES * 60,
        sendMagicLink: async ({ email, url }) => {
          // Quietly send nothing to addresses that aren't allowed. The login
          // page shows the same message either way, so it never reveals who
          // the owner is.
          if (!isAllowedEmail(email)) return;
          // Link to the confirm page rather than the one-time link itself, so
          // mail previews and security scanners can't use it up (see
          // app/admin/login/confirm/page.tsx). Same origin and query string.
          const verify = new URL(url);
          const confirm = new URL("/admin/login/confirm", verify.origin);
          confirm.search = verify.search;
          const { subject, html, text } = magicLinkEmail(confirm.toString(), MAGIC_LINK_MINUTES);
          await sendEmail({ to: email, subject, html, text });
        },
      }),
      // Lets server actions set and clear auth cookies.
      nextCookies(),
    ],
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

/** Better Auth, created on first use so builds never need its env vars. */
export function getAuth() {
  auth ??= createAuth();
  return auth;
}
