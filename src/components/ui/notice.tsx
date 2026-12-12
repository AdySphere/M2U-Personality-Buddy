import { cn } from "@/lib/utils";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react";
import * as React from "react";

const styles = {
  info: { box: "bg-teal-50 border-teal-700/20 text-navy-900", Icon: Info, icon: "text-teal-700" },
  success: { box: "bg-teal-50 border-teal-700/30 text-navy-900", Icon: CheckCircle2, icon: "text-teal-700" },
  warning: { box: "bg-amber-50 border-amber-300 text-amber-950", Icon: AlertTriangle, icon: "text-amber-700" },
  error: { box: "bg-maroon-50 border-maroon-700/30 text-maroon-800", Icon: AlertTriangle, icon: "text-maroon-800" },
};

export function Notice({
  tone = "info",
  title,
  children,
  className,
}: {
  tone?: keyof typeof styles;
  title?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  const s = styles[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex gap-3 rounded-2xl border p-4 text-sm", s.box, className)}>
      <s.Icon aria-hidden className={cn("mt-0.5 h-5 w-5 shrink-0", s.icon)} />
      <div className="space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="leading-relaxed">{children}</div>}
      </div>
    </div>
  );
}
