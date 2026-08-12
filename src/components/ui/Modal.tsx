"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { Button } from "./Button";
import { cn } from "@/lib/cn";

export interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

export function Modal({ open, onOpenChange, title, description, children, footer, className }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => onOpenChange(false);
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onOpenChange]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onOpenChange(false);
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onOpenChange(false);
      }}
      className={cn(
        "m-auto w-[calc(100%_-_1.5rem)] max-w-[28.75rem] max-h-[calc(100dvh_-_1.5rem)] overflow-hidden rounded-[1.125rem] border border-border-strong bg-[linear-gradient(180deg,#17181b,#111214)] p-0 text-text-primary shadow-[0_1px_0_rgba(255,255,255,0.05)_inset,0_32px_100px_rgba(0,0,0,0.72)] backdrop:bg-black/75 backdrop:backdrop-blur-md",
        className,
      )}
    >
      <div className="flex max-h-[calc(100dvh_-_1.5rem)] min-w-0 flex-col">
        <div className="flex min-h-16 shrink-0 items-start justify-between gap-4 border-b border-border px-4 py-3.5 sm:px-5">
          <div className="min-w-0">
            <h2 id={titleId} className="text-[1rem] font-semibold tracking-[-0.02em] text-text-primary">{title}</h2>
            {description ? <p id={descriptionId} className="mt-1 text-[0.625rem] leading-5 text-text-muted">{description}</p> : null}
          </div>
          <Button variant="ghost" size="compact" onClick={() => onOpenChange(false)} aria-label="Close dialog">Close</Button>
        </div>
        <div className="min-h-0 min-w-0 flex-1 overflow-y-auto p-4 sm:p-5">{children}</div>
        {footer ? <div className="shrink-0 border-t border-border px-4 py-3 sm:px-5">{footer}</div> : null}
      </div>
    </dialog>
  );
}
