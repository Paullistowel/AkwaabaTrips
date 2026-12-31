"use client";

import Link from "next/link";
import { phoneLinks } from "@/lib/site";
import { Adinkra } from "@/components/ui/Adinkra";
import { buttonClass } from "@/components/ui/Button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="flex min-h-[80svh] items-center bg-midnight pt-24 text-white">
      <div className="container-st">
        <Adinkra still name="nkyinkyim" className="size-16 text-gold" />
        <h1 className="mt-6 max-w-2xl font-display text-5xl leading-tight sm:text-6xl">This page didn&apos;t load.</h1>
        <p className="mt-4 max-w-lg text-lg leading-relaxed text-white/85">Please try again.{phoneLinks[0] && <> If it keeps happening, call us on <a href={phoneLinks[0].href} className="font-semibold text-gold-warm underline underline-offset-4">{phoneLinks[0].label}</a>.</>}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className={buttonClass("gold", "lg")}>Try again</button>
          <Link href="/" className={buttonClass("outline-light", "lg")}>Return home</Link>
        </div>
      </div>
    </section>
  );
}
