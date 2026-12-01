"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth/auth-client";
import { Button } from "@/components/admin/ui/button";

export function SignOutButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function signOut() {
    startTransition(async () => {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error("Couldn't sign out. Try again.");
        return;
      }
      router.replace("/admin/login");
      router.refresh();
    });
  }

  return (
    <Button variant="ghost" size="lg" className="h-10" onClick={signOut} disabled={pending}>
      <LogOut data-icon="inline-start" aria-hidden />
      {pending ? "Signing out…" : "Sign out"}
    </Button>
  );
}
