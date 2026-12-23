"use client";

import { useRef, useState, type ReactElement } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { messageOf } from "@/lib/api";

type ConfirmProps = { trigger: ReactElement; title: string; body: string; action: string; onConfirm: () => Promise<unknown> };

export function Confirm({ trigger, title, body, action, onConfirm }: ConfirmProps) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const done = useRef(false);

  const run = async () => {
    setBusy(true);
    try {
      await onConfirm();
      done.current = true;
      setOpen(false);
      document.getElementById("content")?.focus({ preventScroll: true });
    } catch (error) {
      toast.error(messageOf(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={trigger} />
      <AlertDialogContent finalFocus={() => (done.current ? document.getElementById("content") : true)} className="w-[calc(100%-2rem)] p-6 data-[size=default]:max-w-md data-[size=default]:sm:max-w-md">
        <AlertDialogTitle className="text-xl font-semibold">{title}</AlertDialogTitle>
        <AlertDialogDescription className="text-base">{body}</AlertDialogDescription>
        <div className="mt-2 flex flex-wrap justify-end gap-2">
          <AlertDialogCancel>Keep it</AlertDialogCancel>
          <Button variant="destructive" disabled={busy} onClick={run}>
            {action}
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
