import Link from "next/link";
import { ArrowRight, Check, MessageCircle, ShieldCheck } from "lucide-react";
import { Section, SectionHeading } from "@/components/site/section";
import { buttonVariants } from "@/components/ui/button";
import { WorldIcon } from "@/components/worlds/world-meta";
import { getPublishedPerspectives, getWorlds } from "@/lib/repos/content";
import { cn } from "@/lib/utils";

export default async function HomePage() {
  const [worlds, perspectives] = await Promise.all([getWorlds(), getPublishedPerspectives()]);
  return (
    <>
      {/* Hero */}
      <section aria-labelledby="hero-title" className="relative overflow-hidden bg-navy-900 text-white">
        <div className="container-page relative grid items-center gap-14 py-20 sm:py-28 lg:grid-cols-[1.15fr_1fr]">
          <div className="animate-rise">
            <p className="eyebrow !text-teal-500">M2U Personality Buddy</p>
            <h1 id="hero-title" className="mt-4 text-5xl font-extrabold leading-[1.02] text-white sm:text-6xl lg:text-7xl">
              The Art of <span className="text-teal-500">Becoming</span>
            </h1>
            <p className="mt-6 max-w-xl text-xl font-semibold leading-snug text-white/90 sm:text-2xl">
              Become more confident in who you are, how you express yourself and where you want to go.
            </p>
            <p className="mt-4 max-w-lg text-lg leading-relaxed text-white/65">
              An interactive space to discover yourself, strengthen your voice, navigate new environments and turn your ambitions into action.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/sign-up" className={cn(buttonVariants({ variant: "teal", size: "lg" }))}>
                Start Your Journey <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
              <Link href="/explore" className={cn(buttonVariants({ variant: "onDark", size: "lg" }))}>Explore M2U</Link>
            </div>
            <p className="mt-6 text-sm text-white/50">Free to start · For adults 18+ · Your reflections stay private</p>
          </div>
          <HeroOrbit worlds={worlds.map((w) => ({ id: w.id, title: w.title }))} />
        </div>
      </section>

      {/* Philosophy */}
      <Section labelledBy="philosophy">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr] lg:items-end">
          <SectionHeading eyebrow="Our philosophy" title="Your journey starts with you." id="philosophy">
            Growth isn't a course you complete. It's a practice of noticing, trying, reflecting and trying again, in your own way and at your own pace.
          </SectionHeading>
          <ul className="grid gap-4 sm:grid-cols-3">
            {[
              ["Start where you are", "There is no fixed path or level to reach. Begin with whatever matters to you today."],
              ["Practise without judgement", "Make mistakes, try again, and be heard. Every accent and background is welcome."],
              ["Move towards real things", "Turn reflection into practical next steps for the opportunities you want."],
            ].map(([t, d]) => (
              <li key={t} className="rounded-2xl border border-line p-5">
                <p className="font-bold text-navy-900">{t}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-text">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Five worlds */}
      <Section className="bg-mist" labelledBy="worlds">
        <SectionHeading eyebrow="Five growth worlds" title="Five places to explore, practise and grow." id="worlds">
          Move between them freely. Each world mixes reflection, practice and practical tools.
        </SectionHeading>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {worlds.map((w) => (
            <li key={w.id}>
              <Link href={`/explore#${w.id}`} className="group flex h-full flex-col rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift">
                <WorldIcon worldId={w.id} />
                <p className="mt-5 text-xs font-bold uppercase tracking-widest text-slate-text">World {w.number}</p>
                <h3 className="mt-1 text-lg font-bold">{w.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-text">{w.tagline}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-teal-700">
                  Explore <ArrowRight aria-hidden className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      {/* Dashboard preview */}
      <Section labelledBy="dashboard-preview">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <SectionHeading eyebrow="Your personal dashboard" title="A calm place to see how far you've come." id="dashboard-preview">
            Your goals, reflections and practice in one place. Progress is personal: no leaderboards, no streak pressure, no comparison.
            <ul className="mt-6 space-y-2 text-base">
              {["Goals broken into achievable steps", "A private journal for reflections and milestones", "Confidence check-ins you can look back on", "Gentle suggestions for what to try next"].map((t) => (
                <li key={t} className="flex gap-2"><Check aria-hidden className="mt-1 h-4 w-4 shrink-0 text-teal-700" />{t}</li>
              ))}
            </ul>
          </SectionHeading>
          <DashboardPreview />
        </div>
      </Section>

      {/* SORA */}
      <Section className="bg-navy-900 text-white" labelledBy="sora">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <div className="rounded-[var(--radius-card)] border border-white/10 bg-navy-800 p-6 shadow-lift" aria-label="Example conversation with SORA" role="figure">
              <p className="text-xs font-semibold uppercase tracking-widest text-white/45">Example conversation</p>
              <div className="mt-5 space-y-4 text-sm leading-relaxed">
                <p className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-teal-700 px-4 py-3 text-white">
                  I want to apply to university abroad, but I don't think I'm confident enough.
                </p>
                <div className="flex gap-3">
                  <span aria-hidden className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-xs font-extrabold text-navy-900">S</span>
                  <p className="max-w-[85%] rounded-2xl rounded-tl-md bg-white/10 px-4 py-3 text-white/90">
                    That sounds like something you really want. Let's break it down. Is the biggest challenge speaking about yourself, preparing your application, or feeling comfortable in a new environment?
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="order-1 lg:order-2">
            <SectionHeading eyebrow="Meet SORA" title="A thoughtful companion, not a cheerleader." id="sora" onDark>
              SORA helps you think through challenges, practise conversations and break big ambitions into small steps. It asks good questions rather than simply agreeing, and it encourages your own thinking.
            </SectionHeading>
            <p className="mt-6 flex gap-2 text-sm text-white/60">
              <ShieldCheck aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-teal-500" />
              SORA is an AI companion for reflection and practice. It is not a therapist, medical professional or admissions adviser.
            </p>
          </div>
        </div>
      </Section>

      {/* Communication */}
      <Section labelledBy="voice">
        <div className="grid gap-12 lg:grid-cols-2">
          <SectionHeading eyebrow="Communication and confidence" title="Your accent is part of your story." id="voice">
            M2U Personality Buddy never treats one accent as better than another. Our practice focuses on clarity, pace, structure and feeling comfortable, so you can be understood while still sounding like you.
          </SectionHeading>
          <ul className="grid gap-3 sm:grid-cols-2">
            {[
              ["Clarity", "Organise your thoughts so others can follow them."],
              ["Pace", "Find a rhythm that feels natural and steady."],
              ["Pronunciation, if you choose", "Practise only the words you want to work on."],
              ["Listening", "Understand others well and respond thoughtfully."],
              ["Structure", "Point, reason, example: simple frames that work."],
              ["Confidence", "Practise privately, then show up with more ease."],
            ].map(([t, d]) => (
              <li key={t} className="rounded-2xl bg-mist p-5">
                <p className="font-bold text-navy-900">{t}</p>
                <p className="mt-1 text-sm text-slate-text">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      {/* Perspectives */}
      <Section className="bg-mist" labelledBy="perspectives">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Perspectives" title="Real experiences, many ways of seeing." id="perspectives">
            Stories and conversations about confidence, communication and finding your way in unfamiliar places.
          </SectionHeading>
          <Link href="/perspectives" className={cn(buttonVariants({ variant: "outline" }))}>Visit Perspectives</Link>
        </div>
        {perspectives.length > 0 ? (
          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {perspectives.slice(0, 3).map((p) => (
              <li key={p.id}>
                <Link href={`/perspectives/${p.slug}`} className="block h-full rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-soft hover:shadow-lift">
                  <p className="text-xs font-bold uppercase tracking-widest text-maroon-800">{p.is_sample ? "Sample · " : ""}{p.kind}</p>
                  <h3 className="mt-2 text-lg font-bold">{p.title}</h3>
                  <p className="mt-2 text-sm text-slate-text">{p.summary}</p>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-10 rounded-2xl border border-dashed border-line bg-white p-6 text-slate-text">
            The first Perspectives are being prepared with contributors. They'll appear here once approved.
          </p>
        )}
      </Section>

      {/* Founder */}
      <Section labelledBy="founder">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow !text-maroon-800">Why M2U Personality Buddy exists</p>
          <h2 id="founder" className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">Growing up across countries and cultures, and the lessons in between.</h2>
          <p className="mt-5 text-lg leading-relaxed text-slate-text">
            Our founder grew up in one country and later moved to another for a parent's work. Adapting to new cultures, languages and ways of
            communicating showed how much confidence and self-expression shape the opportunities people can reach. M2U Personality Buddy is built to help
            bridge that gap.
          </p>
          <Link href="/story" className={cn(buttonVariants({ variant: "outline" }), "mt-8")}>Read our story</Link>
        </div>
      </Section>

      {/* Final CTA */}
      <section aria-labelledby="cta" className="pb-24">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-navy-900 via-navy-800 to-maroon-800 px-8 py-16 text-center text-white sm:px-16">
            <h2 id="cta" className="mx-auto max-w-2xl text-3xl font-extrabold text-white sm:text-4xl">Start wherever you are.</h2>
            <p className="mx-auto mt-4 max-w-xl text-white/75">Create your free M2U Personality Buddy account and take the first small step today.</p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/sign-up" className={cn(buttonVariants({ variant: "light", size: "lg" }))}>Start Your Journey</Link>
              <Link href="/membership" className={cn(buttonVariants({ variant: "onDark", size: "lg" }))}>See membership</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function HeroOrbit({ worlds }: { worlds: { id: string; title: string }[] }) {
  const positions = ["top-[2%] left-1/2 -translate-x-1/2", "top-[30%] right-[0%]", "bottom-[4%] right-[14%]", "bottom-[4%] left-[14%]", "top-[30%] left-[0%]"];
  return (
    <div className="relative mx-auto aspect-square w-full max-w-md" aria-hidden>
      <div className="absolute inset-[8%] rounded-full border border-white/10" />
      <div className="absolute inset-[22%] rounded-full border border-teal-500/30 animate-orbit">
        <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-teal-500" />
      </div>
      <div className="absolute inset-[36%] grid place-items-center rounded-full bg-gradient-to-br from-teal-700 to-maroon-800 shadow-lift">
        <span className="text-center text-sm font-bold leading-tight text-white">You</span>
      </div>
      {worlds.slice(0, 5).map((w, i) => (
        <div key={w.id} className={cn("absolute flex items-center gap-2 rounded-full border border-white/10 bg-navy-800/90 py-1.5 pl-1.5 pr-3.5 backdrop-blur", positions[i])}>
          <WorldIcon worldId={w.id} size="sm" className="rounded-full" />
          <span className="whitespace-nowrap text-xs font-semibold text-white/85">{w.title}</span>
        </div>
      ))}
    </div>
  );
}

function DashboardPreview() {
  return (
    <div className="relative" role="img" aria-label="Illustration of the M2U Personality Buddy dashboard showing a current goal, a recent reflection and a suggested activity">
      <div className="rounded-[1.75rem] border border-line bg-mist p-4 shadow-lift sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-text">Illustrative preview</p>
        <p className="mt-2 text-xl font-extrabold text-navy-900">Welcome to your M2U space.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl bg-white p-4 shadow-soft">
            <p className="text-xs font-semibold text-slate-text">Current goal</p>
            <p className="mt-1 font-bold text-navy-900">Apply for a summer internship</p>
            <div className="mt-3 h-2 rounded-full bg-mist"><div className="h-2 w-3/5 rounded-full bg-teal-700" /></div>
            <p className="mt-2 text-xs text-slate-text">3 of 5 steps</p>
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-soft">
            <p className="text-xs font-semibold text-slate-text">Suggested next</p>
            <p className="mt-1 font-bold text-navy-900">Say it in three</p>
            <p className="mt-1 text-xs text-slate-text">Find Your Voice · 8 min</p>
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-soft sm:col-span-2">
            <p className="text-xs font-semibold text-slate-text">Recent reflection</p>
            <p className="mt-1 text-sm text-navy-900">“I spoke first in the seminar today. Shorter than planned, but clear.”</p>
          </div>
        </div>
      </div>
      <span className="absolute -bottom-4 -left-4 hidden items-center gap-2 rounded-full bg-maroon-800 px-4 py-2 text-xs font-semibold text-white shadow-lift sm:flex">
        <MessageCircle aria-hidden className="h-3.5 w-3.5" /> Milestone recorded
      </span>
    </div>
  );
}
