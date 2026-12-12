import { cn } from "@/lib/utils";

export function Progress({ value, max = 100, label, className, tone = "teal" }: { value: number; max?: number; label: string; className?: string; tone?: "teal" | "maroon" | "navy" }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const bar = { teal: "bg-teal-700", maroon: "bg-maroon-800", navy: "bg-navy-900" }[tone];
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-mist", className)}
    >
      <div className={cn("h-full rounded-full transition-[width] duration-500", bar)} style={{ width: `${pct}%` }} />
    </div>
  );
}
