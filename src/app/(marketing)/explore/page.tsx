import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Lock } from "lucide-react";
import { PageHero, Section } from "@/components/site/section";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { WorldIcon } from "@/components/worlds/world-meta";
import { DEFAULT_ACTIVITIES } from "@/content/activities";
import { TIER_LABEL } from "@/content/plans";
import { DEFAULT_WORLDS } from "@/content/worlds";
import { getViewer } from "@/lib/auth/viewer";
import { getActivities, getWorlds } from "@/lib/repos/content";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Explore the five growth worlds",
  description: "Know Yourself, Find Your Voice, Navigate Your World, Get Opportunity Ready and Become Yourself: explore M2U Personality Buddy's five growth worlds.",
};

export default async function ExplorePage() {
  const [dbWorlds, dbActivities, viewer] = await Promise.all([getWorlds(), getActivities(), getViewer()]);
  // Until an admin installs content, show the built-in worlds so this page is never empty.
  const worlds = dbWorlds.length ? dbWorlds : DEFAULT_WORLDS.filter((w) => w.is_published);
  const activities = dbActivities.length ? dbActivities : DEFAULT_ACTIVITIES;
  const signedIn = Boolean(viewer);
  const worldHref = (id: string) => (signedIn ? `/worlds/${id}` : "/sign-up");
  const activityHref = (worldId: string, id: string) => (signedIn ? `/worlds/${worldId}/${id}` : "/sign-up");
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
                <Link href={worldHref(w.id)} className={cn(buttonVariants(), "mt-8")}>{signedIn ? `Open ${w.title}` : `Begin in ${w.title}`} <ArrowRight aria-hidden className="h-4 w-4" /></Link>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2">
                {list.map((a) => (
                  <li key={a.id}>
                    <Link href={activityHref(w.id, a.id)} className="block h-full rounded-2xl border border-line bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-navy-900/30 hover:shadow-lift">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={a.kind === "tool" ? "teal" : "neutral"}>{a.kind === "tool" ? "Interactive tool" : a.kind === "select" ? "Exercise" : "Reflection"}</Badge>
                      {a.min_tier !== "explorer" && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-maroon-800"><Lock aria-hidden className="h-3 w-3" />{TIER_LABEL[a.min_tier]}</span>
                      )}
                    </div>
                    <h3 className="mt-3 font-bold">{a.title}</h3>
                    <p className="mt-1 text-sm text-slate-text">{a.summary}</p>
                    <p className="mt-3 inline-flex items-center gap-1 text-xs text-slate-text"><Clock aria-hidden className="h-3 w-3" />{a.duration_minutes} min</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Section>
        );
      })}
      <Section labelledBy="explore-cta" className="bg-navy-900 text-white">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="explore-cta" className="text-3xl font-extrabold text-white sm:text-4xl">Start wherever you are.</h2>
          <p className="mt-4 text-lg text-white/75">
            {signedIn ? "Pick a world from your dashboard, or try Discover yourself to see where you'd like to grow first." : "Create a free account to try the activities, take Discover yourself and talk things through with SORA."}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {signedIn ? (
              <>
                <Link href="/dashboard" className={cn(buttonVariants({ variant: "light", size: "lg" }))}>Go to my dashboard</Link>
                <Link href="/discover" className={cn(buttonVariants({ variant: "onDark", size: "lg" }))}>Discover yourself</Link>
              </>
            ) : (
              <>
                <Link href="/sign-up" className={cn(buttonVariants({ variant: "light", size: "lg" }))}>Start Your Journey</Link>
                <Link href="/membership" className={cn(buttonVariants({ variant: "onDark", size: "lg" }))}>See membership plans</Link>
              </>
            )}
          </div>
        </div>
      </Section>
    </>
  );
}
