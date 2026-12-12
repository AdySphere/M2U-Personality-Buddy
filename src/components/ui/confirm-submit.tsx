"use client";

import { useRef } from "react";
import { Button, type ButtonProps } from "./button";

/** A submit button that asks for confirmation in an accessible native dialog. */
export function ConfirmSubmit({ children, title, description, confirmLabel = "Delete", ...props }: ButtonProps & { title: string; description: string; confirmLabel?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  return (
    <>
      <Button type="button" variant="danger" size="sm" onClick={() => ref.current?.showModal()} {...props}>{children}</Button>
      <dialog ref={ref} aria-labelledby="confirm-title" className="m-auto w-[min(28rem,calc(100%-2rem))] rounded-2xl border border-line p-6 shadow-lift backdrop:bg-navy-900/40">
        <h2 id="confirm-title" className="text-lg font-bold">{title}</h2>
        <p className="mt-2 text-sm text-slate-text">{description}</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => ref.current?.close()}>Cancel</Button>
          <Button ref={btn} type="submit" variant="maroon" size="sm" onClick={() => ref.current?.close()}>{confirmLabel}</Button>
        </div>
      </dialog>
    </>
  );
}
