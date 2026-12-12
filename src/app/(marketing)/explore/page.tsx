import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Lock } from "lucide-react";
import { PageHero, Section } from "@/components/site/section";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { WorldIcon } from "@/components/worlds/world-meta";
import { TIER_LABEL } from "@/content/plans";
import { getActivities, getWorlds } from "@/lib/repos/content";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Explore the five growth worlds",
  description: "Know Yourself, Find Your Voice, Navigate Your World, Get Opportunity Ready and Become Yourself: explore M2U Personality Buddy's five growth worlds.",
};

export default async function ExplorePage() {
  const [worlds, activities] = await Promise.all([getWorlds(), getActivities()]);
  return (
    <>
      <PageHero eyebrow="Explore" title="Five worlds. One journey that's yours.">
        Each world brings together reflection, practice and practical tools. Move between them in any order. There is no fixed path.
      </PageHero>
      <nav aria-label="Worlds" className="sticky top-16 z-30 border-b border-line bg-white/90 backdrop-blur">
        <ul className="container-page flex gap-2 overflow-x-auto py-3">
          {worlds.map((w) => (
            <li key={w.id}><a href={`#${w.id}`} className="block whitespace-nowrap rounded-full border border-line px-4 py-1.5 text-sm font-semibold text-navy-900 hover:bg-mist">{w.number}. {w.title}</a></li>
          ))}
        </ul>
      </nav>
      {worlds.map((w, i) => {
        const list = activities.filter((a) => a.world_id === w.id);
        return (
          <Section key={w.id} id={w.id} labelledBy={`${w.id}-title`} className={cn("scroll-mt-28", i % 2 === 1 && "bg-mist")}>
            <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
              <div>
                <WorldIcon worldId={w.id} size="lg" />
                <p className="mt-6 text-xs font-bold uppercase tracking-widest text-slate-text">World {w.number} · {w.theme}</p>
                <h2 id={`${w.id}-title`} className="mt-2 text-3xl font-extrabold sm:text-4xl">{w.title}</h2>
                <p className="mt-4 text-lg leading-relaxed text-slate-text">{w.description}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {w.focus.map((f) => <li key={f}><Badge tone="navy">{f}</Badge></li>)}
                </ul>
                <Link href={`/sign-up`} className={cn(buttonVariants(), "mt-8")}>Begin in {w.title}</Link>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {list.map((a) => (
                  <li key={a.id} className="rounded-2xl border border-line bg-white p-5 shadow-soft">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={a.kind === "tool" ? "teal" : "neutral"}>{a.kind === "tool" ? "Interactive tool" : a.kind === "select" ? "Exercise" : "Reflection"}</Badge>
                      {a.min_tier !== "explorer" && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-maroon-800"><Lock aria-hidden className="h-3 w-3" />{TIER_LABEL[a.min_tier]}</span>
                      )}
                    </div>
                    <h3 className="mt-3 font-bold">{a.title}</h3>
                    <p className="mt-1 text-sm text-slate-text">{a.summary}</p>
                    <p className="mt-3 inline-flex items-center gap-1 text-xs text-slate-text"><Clock aria-hidden className="h-3 w-3" />{a.duration_minutes} min</p>
                  </li>
                ))}
              </ul>
            </div>
          </Section>
        );
      })}
    </>
  );
}
