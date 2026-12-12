import Link from "next/link";
import { Lock } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { TIER_LABEL } from "@/content/plans";
import type { Tier } from "@/lib/db/types";
import { cn } from "@/lib/utils";

export function UpgradePrompt({ required, children }: { required: Tier; children?: React.ReactNode }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-maroon-800/20 bg-maroon-50 p-6">
      <p className="inline-flex items-center gap-2 text-sm font-bold text-maroon-800"><Lock aria-hidden className="h-4 w-4" /> Included with {TIER_LABEL[required]}</p>
      <div className="mt-2 text-sm text-slate-text">{children ?? `This is part of the ${TIER_LABEL[required]} membership.`}</div>
      <Link href="/settings/membership" className={cn(buttonVariants({ variant: "maroon", size: "sm" }), "mt-4")}>See membership options</Link>
    </div>
  );
}
