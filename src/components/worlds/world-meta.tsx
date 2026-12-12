import { Compass, Mic, Sparkles, Sprout, UserRound, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export const WORLD_ICONS: Record<string, LucideIcon> = {
  "know-yourself": UserRound,
  "find-your-voice": Mic,
  "navigate-your-world": Compass,
  "get-opportunity-ready": Sparkles,
  "become-yourself": Sprout,
};

/** Navy anchors, teal for progress/interaction, maroon for selected emotional highlights. */
export const WORLD_ACCENTS: Record<string, { bg: string; fg: string; ring: string }> = {
  "know-yourself": { bg: "bg-navy-900", fg: "text-white", ring: "ring-navy-900/15" },
  "find-your-voice": { bg: "bg-teal-700", fg: "text-white", ring: "ring-teal-700/20" },
  "navigate-your-world": { bg: "bg-navy-800", fg: "text-teal-500", ring: "ring-navy-800/15" },
  "get-opportunity-ready": { bg: "bg-teal-50", fg: "text-teal-700", ring: "ring-teal-700/20" },
  "become-yourself": { bg: "bg-maroon-800", fg: "text-white", ring: "ring-maroon-800/20" },
};

export function WorldIcon({ worldId, className, size = "md" }: { worldId: string; className?: string; size?: "sm" | "md" | "lg" }) {
  const Icon = WORLD_ICONS[worldId] ?? Sparkles;
  const accent = WORLD_ACCENTS[worldId] ?? WORLD_ACCENTS["know-yourself"];
  const dims = { sm: "h-8 w-8 [&>svg]:h-4 [&>svg]:w-4", md: "h-11 w-11 [&>svg]:h-5 [&>svg]:w-5", lg: "h-14 w-14 [&>svg]:h-6 [&>svg]:w-6" }[size];
  return (
    <span className={cn("grid shrink-0 place-items-center rounded-2xl", accent.bg, accent.fg, dims, className)}>
      <Icon aria-hidden />
    </span>
  );
}
