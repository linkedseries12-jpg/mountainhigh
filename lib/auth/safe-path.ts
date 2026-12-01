/**
 * Only ever send people back to an admin page on this site: a plain
 * /admin path, never another host, never the login pages themselves.
 */
export function safeAdminPath(value: string | string[] | null | undefined): string {
  if (typeof value !== "string") return "/admin";
  const ok = /^\/admin(\/[A-Za-z0-9\-_/]*)?$/.test(value) && !value.startsWith("/admin/login");
  return ok ? value : "/admin";
}
