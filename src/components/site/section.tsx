import { cn } from "@/lib/utils";

export function Section({ className, children, id, labelledBy }: { className?: string; children: React.ReactNode; id?: string; labelledBy?: string }) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("py-20 sm:py-28", className)}>
      <div className="container-page">{children}</div>
    </section>
  );
}

export function SectionHeading({ eyebrow, title, id, children, className, onDark }: { eyebrow?: string; title: string; id?: string; children?: React.ReactNode; className?: string; onDark?: boolean }) {
  return (
    <div className={cn("max-w-2xl", className)}>
      {eyebrow && <p className={cn("eyebrow", onDark && "!text-teal-500")}>{eyebrow}</p>}
      <h2 id={id} className={cn("mt-3 text-3xl font-extrabold leading-tight sm:text-[2.6rem]", onDark && "text-white")}>{title}</h2>
      {children && <div className={cn("mt-4 text-lg leading-relaxed", onDark ? "text-white/70" : "text-slate-text")}>{children}</div>}
    </div>
  );
}

export function PageHero({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="relative overflow-hidden bg-navy-900 text-white">
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10">
        <div className="absolute inset-10 rounded-full border border-teal-500/25" />
      </div>
      <div className="container-page relative py-20 sm:py-24">
        <p className="eyebrow !text-teal-500">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold leading-[1.08] text-white sm:text-5xl">{title}</h1>
        {children && <div className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{children}</div>}
      </div>
    </div>
  );
}
