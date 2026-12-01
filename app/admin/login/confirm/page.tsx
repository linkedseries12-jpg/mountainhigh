import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { safeAdminPath } from "@/lib/auth/safe-path";
import { Button } from "@/components/admin/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/card";

// The sign-in email links here, not straight to the one-time link. Mail apps
// and email security scanners open links to preview or check them, which
// would use the link up before the owner clicks it. They load this page but
// never press the button, so the link survives until the owner does.

export const metadata: Metadata = {
  title: "Finish signing in",
  // Keep the token out of any Referer header.
  referrer: "no-referrer",
};

const TOKEN = /^[A-Za-z0-9_-]{16,128}$/;

export default function ConfirmSignInPage({ searchParams }: PageProps<"/admin/login/confirm">) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-muted/40 px-4 py-10">
      <Suspense fallback={<div className="h-56 w-full max-w-sm rounded-xl bg-card ring-1 ring-foreground/10" />}>
        <Confirm searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Confirm({ searchParams }: Pick<PageProps<"/admin/login/confirm">, "searchParams">) {
  const params = await searchParams;
  const token = typeof params.token === "string" && TOKEN.test(params.token) ? params.token : null;
  const next = safeAdminPath(params.callbackURL);

  if (!token) {
    return (
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-xl">This link doesn&apos;t work</CardTitle>
          <CardDescription>It may be incomplete. Ask for a new sign-in link.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild size="lg" className="h-11 w-full">
            <Link href="/admin/login">Back to sign in</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-xl">Finish signing in</CardTitle>
        <CardDescription>Press the button to sign in to the Mountain High admin.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-3">
        {/* A plain GET form: works without JavaScript, and nothing happens
            until a person presses the button. */}
        <form action="/api/auth/magic-link/verify" method="get" className="grid">
          <input type="hidden" name="token" value={token} />
          <input type="hidden" name="callbackURL" value={next} />
          <input type="hidden" name="errorCallbackURL" value="/admin/login" />
          <Button type="submit" size="lg" className="h-11">
            Sign in
          </Button>
        </form>
        <p className="text-sm text-muted-foreground">
          The link works once and expires 10 minutes after it was sent.
        </p>
      </CardContent>
    </Card>
  );
}
