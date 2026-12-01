"use client";

import { useState, useTransition } from "react";
import { Mail } from "lucide-react";
import { authClient } from "@/lib/auth/auth-client";
import { Alert, AlertDescription } from "@/components/admin/ui/alert";
import { Button } from "@/components/admin/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/admin/ui/card";
import { Input } from "@/components/admin/ui/input";
import { Label } from "@/components/admin/ui/label";

type Props = {
  /** Admin page to land on after signing in. */
  next: string;
  /** Error code Better Auth appends to the login URL after a failed sign-in. */
  error?: string;
  googleEnabled: boolean;
};

function describeError(code: string): string {
  const c = code.toUpperCase();
  if (c.includes("EXPIRED") || c.includes("TOKEN")) {
    return "That sign-in link has expired or was already used. Ask for a new one below.";
  }
  return "That account can't sign in here. Only the site owner's email address has access.";
}

export function LoginForm({ next, error, googleEnabled }: Props) {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(error ? describeError(error) : null);
  const [sending, startSending] = useTransition();
  const [redirecting, startRedirect] = useTransition();

  function sendLink(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = email.trim();
    setProblem(null);
    startSending(async () => {
      const { error } = await authClient.signIn.magicLink({
        email: address,
        callbackURL: next,
        errorCallbackURL: "/admin/login",
      });
      if (error?.status === 429) {
        setProblem("Too many attempts. Wait a few minutes, then try again.");
      } else if (error && error.status >= 500) {
        setProblem("We couldn't send the email just now. Try again in a minute.");
      } else if (error) {
        setProblem("Check the email address and try again.");
      } else {
        // The same message whether or not the address is allowed, so this
        // page never reveals who can sign in.
        setSentTo(address);
      }
    });
  }

  function signInWithGoogle() {
    setProblem(null);
    startRedirect(async () => {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: next,
        errorCallbackURL: "/admin/login",
      });
      if (error) {
        setProblem(
          error.status === 429
            ? "Too many attempts. Wait a few minutes, then try again."
            : "Google sign-in couldn't start. Try again, or use the email link."
        );
      }
    });
  }

  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle className="text-xl">Sign in</CardTitle>
        <CardDescription>Edit the Mountain High website. Only the owner can sign in.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-5">
        {problem && (
          <Alert variant="destructive" aria-live="polite">
            <AlertDescription>{problem}</AlertDescription>
          </Alert>
        )}

        {sentTo ? (
          <div className="grid gap-4" aria-live="polite">
            <div className="flex gap-3 rounded-lg bg-muted p-4 text-sm">
              <Mail className="mt-0.5 size-4 shrink-0" aria-hidden />
              <p>
                If <strong className="break-all">{sentTo}</strong> is allowed to sign in, a link is on
                its way. Open it on this device within 10 minutes.
              </p>
            </div>
            <Button variant="outline" size="lg" className="h-11" onClick={() => setSentTo(null)}>
              Use a different email
            </Button>
          </div>
        ) : (
          <>
            {googleEnabled && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="h-11"
                  onClick={signInWithGoogle}
                  disabled={redirecting}
                >
                  <GoogleMark />
                  {redirecting ? "Opening Google…" : "Continue with Google"}
                </Button>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="h-px flex-1 bg-border" />
                  or get a link by email
                  <span className="h-px flex-1 bg-border" />
                </div>
              </>
            )}
            <form onSubmit={sendLink} className="grid gap-3">
              <div className="grid gap-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11"
                />
              </div>
              <Button type="submit" size="lg" className="h-11" disabled={sending}>
                {sending ? "Sending…" : "Email me a sign-in link"}
              </Button>
            </form>
          </>
        )}
      </CardContent>
    </Card>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4">
      <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.13 0-5.78-2.11-6.72-4.95H1.27v3.11A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.8.14-1.57.38-2.29V6.6H1.27A12 12 0 0 0 0 12c0 1.94.46 3.77 1.27 5.4l4.01-3.11z" />
      <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.27 6.6l4.01 3.11C6.22 6.86 8.87 4.75 12 4.75z" />
    </svg>
  );
}
