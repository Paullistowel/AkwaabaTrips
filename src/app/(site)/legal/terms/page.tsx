import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Terms & Conditions", robots: { index: false } };

/** Placeholder: the final legal text must be supplied and reviewed by Akwaaba Trips. */
export default function Page() {
  return (
    <section className="bg-ivory pb-24 pt-40">
      <div className="container-st max-w-3xl">
        <p className="eyebrow text-graphite/70">Legal</p>
        <h1 className="mt-5 font-display text-5xl text-midnight">Terms & Conditions</h1>
        <div className="mt-8 rounded-xl border border-gold/50 bg-white p-6 text-graphite/80">
          <p className="font-semibold text-midnight">This document is being finalised.</p>
          <p className="mt-2 text-sm leading-relaxed">
            Akwaaba Trips&apos; full Terms & Conditions will be published here. If you have questions in the meantime, please <Link href="/contact" className="font-semibold text-midnight underline underline-offset-2">contact us</Link>.
          </p>
        </div>
      </div>
    </section>
  );
}
