import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect, unstable_rethrow } from "next/navigation";
import { getOwner } from "@/lib/auth/require-owner";
import { safeAdminPath } from "@/lib/auth/safe-path";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-muted/40 px-4 py-10">
      <Suspense fallback={<div className="h-80 w-full max-w-sm rounded-xl bg-card ring-1 ring-foreground/10" />}>
        <Login searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Login({ searchParams }: Pick<PageProps<"/admin/login">, "searchParams">) {
  const params = await searchParams;
  const next = safeAdminPath(params.next);
  if (await signedInOwner()) redirect(next);

  return (
    <LoginForm
      next={next}
      error={typeof params.error === "string" ? params.error : undefined}
      googleEnabled={Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)}
    />
  );
}

async function signedInOwner() {
  try {
    return await getOwner();
  } catch (error) {
    unstable_rethrow(error);
    console.error("[admin/login] could not read the session", error);
    return null;
  }
}
