"use client";

import { createAuthClient } from "better-auth/react";
import { magicLinkClient } from "better-auth/client/plugins";

// Same-origin client for the admin login page and sign-out button.
export const authClient = createAuthClient({
  plugins: [magicLinkClient()],
});
