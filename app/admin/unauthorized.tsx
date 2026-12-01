import Link from "next/link";
import { Button } from "@/components/admin/ui/button";

// Shown when an admin action runs without a valid owner session, for example
// after signing out in another tab.
export default function AdminUnauthorized() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-xl font-semibold">You&apos;re signed out</h1>
      <p className="max-w-sm text-muted-foreground">
        Your session has ended. Sign in again to keep editing.
      </p>
      <Button asChild size="lg" className="h-11 px-5">
        <Link href="/admin/login">Sign in</Link>
      </Button>
    </main>
  );
}
