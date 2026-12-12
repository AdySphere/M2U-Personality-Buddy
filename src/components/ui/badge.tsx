import { cn } from "@/lib/utils";
import * as React from "react";

const tones = {
  navy: "bg-navy-900/5 text-navy-900 border-navy-900/10",
  teal: "bg-teal-50 text-teal-700 border-teal-700/15",
  maroon: "bg-maroon-50 text-maroon-800 border-maroon-800/15",
  neutral: "bg-mist text-slate-text border-line",
  warning: "bg-amber-50 text-amber-900 border-amber-300/60",
} as const;

export function Badge({ tone = "neutral", className, ...props }: React.HTMLAttributes<HTMLSpanElement> & { tone?: keyof typeof tones }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold", tones[tone], className)}
      {...props}
    />
  );
}
