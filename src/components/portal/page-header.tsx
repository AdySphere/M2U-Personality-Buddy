import { cn } from "@/lib/utils";

export function PageHeader({ eyebrow, title, children, actions, className }: { eyebrow?: string; title: string; children?: React.ReactNode; actions?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mb-8 flex flex-wrap items-end justify-between gap-4", className)}>
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="mt-1.5 text-3xl font-extrabold sm:text-4xl">{title}</h1>
        {children && <div className="mt-2 text-slate-text">{children}</div>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
