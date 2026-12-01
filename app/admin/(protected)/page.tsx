import type { Metadata } from "next";
import { Suspense } from "react";
import { ExternalLink } from "lucide-react";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { signOutEverywhere } from "@/lib/admin/actions/session";
import { Button } from "@/components/admin/ui/button";
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/admin/ui/card";

export const metadata: Metadata = { title: "Dashboard" };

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
