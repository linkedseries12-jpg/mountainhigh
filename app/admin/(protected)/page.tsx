import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ExternalLink } from "lucide-react";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { signOutEverywhere } from "@/lib/admin/actions/session";
import { Button } from "@/components/admin/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/admin/ui/card";

export const metadata: Metadata = { title: "Dashboard" };

const shortcuts = [
  { href: "/admin/pages", title: "Pages", text: "Words and photos on the home, about, contact and other pages." },
  { href: "/admin/treks", title: "Treks", text: "Add, edit, publish and reorder treks." },
  { href: "/admin/destinations", title: "Destinations", text: "The regions you trek in." },
  { href: "/admin/guides", title: "Guides", text: "The people who walk with your guests." },
  { href: "/admin/journal", title: "Journal", text: "Write, schedule and publish journal posts." },
  { href: "/admin/media", title: "Media", text: "Upload photos, describe them and see where each one is used." },
  { href: "/admin/settings", title: "Settings", text: "Contact details, menu, footer and search defaults." },
  { href: "/admin/trash", title: "Trash", text: "Restore anything deleted in the last 30 days." },
];

export default function DashboardPage() {
  return (
    <Suspense fallback={null}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  const owner = await ownerOrLogin();
  const firstName = owner.name?.split(" ")[0];

  return (
    <div className="grid gap-8">
      <div className="grid gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          {firstName ? `Welcome back, ${firstName}` : "Welcome back"}
        </h1>
        <p className="text-muted-foreground">Signed in as {owner.email}</p>
      </div>

      <nav aria-label="Edit your site">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shortcuts.map((s) => (
            <li key={s.href}>
              <Link
                href={s.href}
                className="grid h-full gap-1 rounded-xl border bg-card p-4 outline-none hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <span className="font-medium">{s.title}</span>
                <span className="text-sm text-muted-foreground">{s.text}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Your website</CardTitle>
            <CardDescription>See the live site the way visitors see it.</CardDescription>
          </CardHeader>
          <CardFooter>
            <Button asChild variant="outline" size="lg" className="h-10">
              <a href="/" target="_blank" rel="noopener">
                View site
                <ExternalLink data-icon="inline-end" aria-hidden />
              </a>
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Signed-in devices</CardTitle>
            <CardDescription>
              Lost a phone, or signed in on a shared computer? Sign out everywhere, including here.
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <form action={signOutEverywhere}>
              <Button type="submit" variant="outline" size="lg" className="h-10">
                Sign out on all devices
              </Button>
            </form>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
