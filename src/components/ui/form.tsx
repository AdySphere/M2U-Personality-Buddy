import { cn } from "@/lib/utils";
import * as React from "react";

const fieldBase =
  "w-full rounded-xl border border-line bg-white px-4 text-ink placeholder:text-slate-text/70 transition focus:border-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-500/15 disabled:bg-mist aria-[invalid=true]:border-maroon-700";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(fieldBase, "h-11", className)} {...props} />;
}
export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(fieldBase, "min-h-28 py-3 leading-relaxed", className)} {...props} />;
}
export function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(fieldBase, "h-11 pr-8", className)} {...props} />;
}
export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-1.5 block text-sm font-semibold text-navy-900", className)} {...props} />;
}
export function Hint({ className, ...props }: React.HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn("mt-1.5 text-sm text-slate-text", className)} {...props} />;
}
export function FieldError({ id, messages }: { id?: string; messages?: string[] }) {
  if (!messages?.length) return null;
  return (
    <p id={id} className="mt-1.5 text-sm font-medium text-maroon-800" role="alert">
      {messages[0]}
    </p>
  );
}
