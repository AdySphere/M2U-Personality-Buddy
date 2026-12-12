import { cn } from "@/lib/utils";

/** M2U Personality Buddy mark: an open orbit around a core, suggesting growth outward from the self. */
export function LogoMark({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={cn("h-8 w-8", className)}>
      <circle cx="20" cy="20" r="17" fill="none" stroke={onDark ? "#ffffff" : "#101A2B"} strokeOpacity={onDark ? 0.35 : 0.18} strokeWidth="2" />
      <path d="M20 3a17 17 0 0 1 17 17" fill="none" stroke="#16A6AD" strokeWidth="3" strokeLinecap="round" />
      <path d="M8 32a17 17 0 0 1-5-12" fill="none" stroke="#842B49" strokeWidth="3" strokeLinecap="round" />
      <circle cx="20" cy="20" r="6.5" fill={onDark ? "#ffffff" : "#101A2B"} />
      <circle cx="37" cy="20" r="2.4" fill="#16A6AD" />
    </svg>
  );
}

export function Logo({ className, onDark = false }: { className?: string; onDark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark onDark={onDark} />
      <span className={cn("text-[1.15rem] font-extrabold tracking-tight", onDark ? "text-white" : "text-navy-900")}>
        M2U <span className={cn("font-bold", onDark ? "text-teal-500" : "text-teal-700")}>Personality Buddy</span>
      </span>
    </span>
  );
}
