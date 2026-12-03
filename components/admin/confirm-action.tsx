"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { SaveResult } from "@/lib/admin/form/types";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/admin/ui/alert-dialog";
import { Button } from "@/components/admin/ui/button";

type Props = {
  /** A server action, already bound to its item. */
  action: () => Promise<SaveResult>;
  /** The button that opens the dialog. */
  trigger: React.ReactNode;
  triggerVariant?: "outline" | "ghost" | "destructive" | "default";
  triggerSize?: "lg" | "icon" | "sm";
  triggerLabel?: string;
  title: string;
  description: React.ReactNode;
  confirmLabel: string;
  destructive?: boolean;
  /** Where to go once it's done; otherwise the page refreshes. */
  redirect?: string;
  /** Skip the dialog: for actions that are easy to undo, like Restore. */
  noConfirm?: boolean;
};

/** A button for an action that changes or removes something, with a confirmation step. */
export function ConfirmAction({
  action,
  trigger,
  triggerVariant = "outline",
  triggerSize = "lg",
  triggerLabel,
  title,
  description,
  confirmLabel,
  destructive = false,
  redirect,
  noConfirm = false,
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const run = () =>
    startTransition(async () => {
      let result: SaveResult;
      try {
        result = await action();
      } catch {
        toast.error("Something went wrong. Check your connection and try again.");
        return;
      }
      setOpen(false);
      if (!result.ok) {
        toast.error(result.message);
        return;
      }
      toast.success(result.message);
      if (redirect ?? result.redirect) router.push((redirect ?? result.redirect)!);
      else router.refresh();
    });

  const buttonClass = triggerSize === "lg" ? "h-10" : triggerSize === "sm" ? "h-8" : undefined;

  if (noConfirm) {
    return (
      <Button type="button" variant={triggerVariant} size={triggerSize} className={buttonClass} disabled={pending} onClick={run} aria-label={triggerLabel}>
        {trigger}
      </Button>
    );
  }

  return (
    <AlertDialog open={open} onOpenChange={(o) => !pending && setOpen(o)}>
      <AlertDialogTrigger asChild>
        <Button type="button" variant={triggerVariant} size={triggerSize} className={buttonClass} aria-label={triggerLabel}>
          {trigger}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            variant={destructive ? "destructive" : "default"}
            disabled={pending}
            onClick={(e) => {
              e.preventDefault();
              run();
            }}
          >
            {pending ? "Working…" : confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
