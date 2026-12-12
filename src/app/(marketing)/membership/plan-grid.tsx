"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface PlanView { id: string; name: string; tagline: string; monthly: number; annual: number; features: string[] }

export function PlanGrid({ plans, ctaHref }: { plans: PlanView[]; ctaHref: string }) {
  const [interval, setInterval] = useState<"month" | "year">("month");
  return (
    <>
      <div role="radiogroup" aria-label="Billing period" className="mx-auto mb-10 flex w-fit rounded-full border border-line bg-mist p-1">
        {(["month", "year"] as const).map((v) => (
          <button
            key={v}
            role="radio"
            aria-checked={interval === v}
            onClick={() => setInterval(v)}
            className={cn("rounded-full px-5 py-2 text-sm font-semibold transition", interval === v ? "bg-white text-navy-900 shadow-soft" : "text-slate-text")}
          >
            {v === "month" ? "Monthly" : "Annual"}
          </button>
        ))}
      </div>
      <ul className="grid gap-5 lg:grid-cols-3">
        {plans.map((p) => {
          const featured = p.id === "growth";
          const price = interval === "month" ? p.monthly : p.annual;
          return (
            <li key={p.id} className={cn("flex flex-col rounded-[var(--radius-card)] border p-7", featured ? "border-navy-900 bg-navy-900 text-white shadow-lift" : "border-line bg-white shadow-soft")}>
              <div className="flex items-center justify-between">
                <h3 className={cn("text-xl font-extrabold", featured && "text-white")}>{p.name}</h3>
                {featured && <span className="rounded-full bg-teal-500 px-3 py-1 text-xs font-bold text-navy-900">Most balanced</span>}
              </div>
              <p className={cn("mt-1 text-sm", featured ? "text-white/70" : "text-slate-text")}>{p.tagline}</p>
              <p className="mt-6">
                {price === 0 ? (
                  <span className="text-4xl font-extrabold">Free</span>
                ) : (
                  <>
                    <span className="text-sm font-semibold">AED </span>
                    <span className="text-4xl font-extrabold">{price}</span>
                    <span className={cn("text-sm", featured ? "text-white/60" : "text-slate-text")}> / {interval === "month" ? "month" : "year"}</span>
                  </>
                )}
              </p>
              {price > 0 && interval === "year" && p.monthly > 0 && (
                <p className={cn("mt-1 text-xs", featured ? "text-teal-500" : "text-teal-700")}>
                  About {Math.round((1 - p.annual / (p.monthly * 12)) * 100)}% less than monthly
                </p>
              )}
              <ul className="mt-6 flex-1 space-y-2.5 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2"><Check aria-hidden className={cn("mt-0.5 h-4 w-4 shrink-0", featured ? "text-teal-500" : "text-teal-700")} />{f}</li>
                ))}
              </ul>
              <Link href={ctaHref} className={cn(buttonVariants({ variant: featured ? "teal" : "outline", size: "lg" }), "mt-8")}>
                {price === 0 ? "Start free" : `Choose ${p.name}`}
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 text-center text-xs text-slate-text">Indicative prices in UAE dirhams (AED). Final pricing, taxes and terms will be confirmed before paid plans launch.</p>
    </>
  );
}
