import { Suspense } from "react";
import { ownerOrLogin } from "@/lib/auth/require-owner";
import { AdminShell, AdminShellFallback } from "@/components/admin/admin-shell";

// Second lock on /admin: a real session check (database) plus the
// ADMIN_EMAILS allowlist. Everything except /admin/login sits in here.

export default function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<AdminShellFallback />}>
      <OwnerGate>{children}</OwnerGate>
    </Suspense>
  );
}

async function OwnerGate({ children }: { children: React.ReactNode }) {
  const owner = await ownerOrLogin();
  return <AdminShell owner={owner}>{children}</AdminShell>;
}
