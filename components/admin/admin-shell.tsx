import Link from "next/link";
import { ExternalLink } from "lucide-react";
import type { Owner } from "@/lib/auth/require-owner";
import { Button } from "@/components/admin/ui/button";
import { AdminNav } from "./admin-nav";
import { SignOutButton } from "./sign-out-button";

export function AdminShell({ owner, children }: { owner: Owner; children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-20 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-2 px-4">
          <Link href="/admin" className="mr-auto font-semibold tracking-tight">
            Mountain High <span className="font-normal text-muted-foreground">admin</span>
          </Link>
          <span className="hidden max-w-56 truncate text-sm text-muted-foreground md:inline">{owner.email}</span>
          <Button asChild variant="ghost" size="lg" className="h-10">
            <a href="/" target="_blank" rel="noopener">
              View site
              <ExternalLink data-icon="inline-end" aria-hidden />
            </a>
          </Button>
          <SignOutButton />
        </div>
        <AdminNav />
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}

export function AdminShellFallback() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="h-[6.25rem] border-b" />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8" aria-busy="true" />
    </div>
  );
}
