import type { z } from "zod";

// Shapes shared by the admin server actions and the client form.

/** What every admin save answers. Field errors are keyed by path, e.g. "hero.title" or "faqs.2.answer". */
export type SaveResult =
  | { ok: true; message: string; value?: unknown; redirect?: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };

/** A media library image, as the image picker shows it. */
export type MediaOption = { id: string; url: string; alt: string; width: number | null; height: number | null };

export const pathKey = (path: readonly PropertyKey[]) => path.map(String).join(".");

/** Zod's own wording is written for developers; custom messages pass through. */
function friendly(issue: z.core.$ZodIssue): string {
  const i = issue as z.core.$ZodIssue & { maximum?: number | bigint; minimum?: number | bigint; origin?: string; format?: string };
  switch (issue.code) {
    case "too_big":
      if (i.origin === "string") return `Keep this to ${i.maximum} characters or fewer.`;
      if (i.origin === "array" || i.origin === "set") return `Up to ${i.maximum} items.`;
      return `Use ${i.maximum} or less.`;
    case "too_small":
      if (i.origin === "string") return Number(i.minimum) <= 1 ? "This can't be empty." : `Use at least ${i.minimum} characters.`;
      if (i.origin === "array" || i.origin === "set") return `Add at least ${i.minimum}.`;
      return `Use ${i.minimum} or more.`;
    case "invalid_format":
      if (i.format === "email") return "Enter an email address, like name@example.com.";
      if (i.format === "url") return "Enter a full web address starting with https://.";
      return issue.message.startsWith("Invalid") ? "This isn't in the right format." : issue.message;
    case "invalid_type":
      return "This is required.";
    case "invalid_value":
      return "Choose one of the options.";
    default:
      return issue.message;
  }
}

/** Turns Zod issues into one message per field path (the first issue wins). */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = pathKey(issue.path);
    if (!(key in out)) out[key] = friendly(issue);
  }
  return out;
}

export function invalid(error: z.ZodError): SaveResult {
  return { ok: false, message: "Some fields need attention.", fieldErrors: fieldErrors(error) };
}
