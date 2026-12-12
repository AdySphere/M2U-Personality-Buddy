import type { LucideIcon } from "lucide-react";
import * as React from "react";

export function EmptyState({ icon: Icon, title, children, action }: { icon: LucideIcon; title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-[var(--radius-card)] border border-dashed border-line bg-mist/50 px-6 py-12 text-center">
      <span className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-white text-teal-700 shadow-soft">
        <Icon aria-hidden className="h-5 w-5" />
      </span>
      <h3 className="text-base font-bold">{title}</h3>
      {children && <div className="mt-1.5 max-w-md text-sm text-slate-text">{children}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
