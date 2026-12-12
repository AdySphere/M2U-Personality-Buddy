import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Section } from "@/components/site/section";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Our Story",
  description: "Why M2U Personality Buddy exists: a founder's experience of growing up across countries and cultures, and learning how communication shapes confidence and opportunity.",
};

export default function StoryPage() {
  return (
    <>
      <PageHero eyebrow="Our Story" title="Built from the experience of starting again somewhere new.">
        M2U Personality Buddy began with a simple observation: talent is everywhere, but the confidence to express it isn't always given the same chance.
      </PageHero>
      <Section>
        <article className="mx-auto max-w-2xl space-y-12 text-lg leading-relaxed text-slate-text">
          <Chapter n="01" title="Where it started">
            Our founder grew up in a busy city full of languages, energy and ways of being. It was home: a place where the rhythms of
            conversation felt familiar and finding your place in them came naturally.
          </Chapter>
          <Chapter n="02" title="Starting again in a new country">
            Later, a parent's work took the family to a new country. Moving meant adapting to a different culture, new languages, unfamiliar social
            expectations and new ways of communicating. Things that had once felt natural now needed to be learned again.
          </Chapter>
          <Chapter n="03" title="What that experience revealed">
            Moving between environments highlighted something important. A person's ability to express themselves, feel confident, communicate across
            cultures and navigate unfamiliar situations can have a major influence on the opportunities they reach.
          </Chapter>
          <Chapter n="04" title="Talent needs a way through">
            Many talented young people have real ambition, but struggle with self-doubt, feeling out of place, expressing themselves clearly,
            interviews and applications, or simply knowing where to begin. Not because they lack ability, but because no one helped them navigate the
            unfamiliar.
          </Chapter>
          <Chapter n="05" title="Creating M2U Personality Buddy">
            M2U stands for “mine to yours”. M2U Personality Buddy is designed to help bridge that gap: a supportive, intelligent companion that helps people discover their strengths,
            strengthen their voice and move forward at their own pace. Not a classroom, not a course, but a space to practise, reflect and grow.
          </Chapter>
          <blockquote className="border-l-4 border-maroon-800 pl-6 text-2xl font-bold leading-snug text-navy-900">
            Help people become more confident in who they are, how they communicate and what they believe they can achieve.
            <footer className="mt-3 text-sm font-semibold uppercase tracking-widest text-slate-text">The M2U Personality Buddy promise</footer>
          </blockquote>
          <div className="flex flex-wrap gap-3 pt-4">
            <Link href="/sign-up" className={cn(buttonVariants({ size: "lg" }))}>Start Your Journey</Link>
            <Link href="/explore" className={cn(buttonVariants({ variant: "outline", size: "lg" }))}>Explore the five worlds</Link>
          </div>
        </article>
      </Section>
    </>
  );
}

function Chapter({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section>
      <p className="text-sm font-bold tracking-widest text-teal-700">{n}</p>
      <h2 className="mt-1 text-2xl font-extrabold">{title}</h2>
      <p className="mt-3">{children}</p>
    </section>
  );
}
