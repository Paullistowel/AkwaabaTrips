import type { ReactNode } from "react";

/** Plain reading page used for privacy, terms and cookies. */
export function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return (
    <>
      <div className="h-20 bg-midnight lg:h-24" />
      <section className="section bg-ivory">
        <div className="container-st max-w-4xl! text-graphite/90">
          <h1 className="font-display text-4xl sm:text-5xl text-midnight">{title}</h1>
          <p className="mt-3 max-w-2xl sm:mt-5 sm:text-lg leading-relaxed">{intro}</p>
          {children}
        </div>
      </section>
    </>
  );
}

export function LegalSections({ items }: { items: { title: string; body: ReactNode }[] }) {
  return (
    <div className="mt-6 divide-y sm:mt-10 divide-midnight/10 border-y border-midnight/10">
      {items.map((s) => (
        <div key={s.title} className="grid gap-2 py-5 sm:py-7 sm:grid-cols-[14rem_1fr] sm:gap-8">
          <h2 className="text-lg font-bold text-midnight">{s.title}</h2>
          <div className="space-y-3 leading-relaxed [&_a]:font-semibold [&_a]:text-midnight [&_a]:underline [&_a]:underline-offset-4">{s.body}</div>
        </div>
      ))}
    </div>
  );
}
