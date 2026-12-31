import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { photos } from "@/lib/photos";
import { packageCategories } from "@/lib/content";
import { PageHero } from "@/components/page/PageHero";
import { CtaBand } from "@/components/page/CtaBand";
import { Reveal } from "@/components/ui/Reveal";
import { buttonClass } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Ghana Trips",
  description: "Trips within Ghana with flights, stays and transfers arranged together.",
};

export default function PackagesPage() {
  return (
    <>
      <PageHero
        title="Trips within Ghana"
        text="Tell us the kind of trip you want. We put the flights, stays and transfers together around your dates and budget."
        photo={photos.mole}
        crumbs={[{ label: "Ghana trips" }]}
      />
      <section className="bg-ivory py-20 lg:py-28">
        <div className="container-st space-y-6">
          {packageCategories.map((p, i) => (
            <Reveal key={p.slug}>
              <article id={p.slug} className="group grid scroll-mt-28 overflow-hidden rounded-[1.25rem] bg-white ring-1 ring-mist lg:grid-cols-[1.25fr_1fr]">
                <div className={`relative min-h-[18rem] overflow-hidden sm:min-h-[22rem] ${i % 2 ? "lg:order-2" : ""}`}>
                  <Image src={p.image.src} alt={p.image.alt} fill sizes="(min-width:1024px) 55vw, 100vw" className="object-cover transition-transform duration-[1.6s] ease-premium group-hover:scale-105" />
                </div>
                <div className="flex flex-col justify-center p-8 sm:p-12">
                  <p className="font-semibold text-graphite/80">{p.label}</p>
                  <h2 className="mt-4 font-display text-4xl leading-tight text-midnight sm:text-[2.75rem]">{p.title}</h2>
                  <p className="mt-4 max-w-md text-base leading-relaxed text-graphite/70">{p.summary}</p>
                  <p className="mt-4 text-xs text-graphite/75">Itinerary, inclusions and pricing are prepared for you on enquiry.</p>
                  <Link href={`/enquire?service=packages&category=${p.slug}`} className={buttonClass("navy", "lg", "mt-8 self-start")}>
                    Enquire about {p.label.toLowerCase()} <ArrowRight className="size-4" />
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
      <CtaBand title="Have something different in mind?" text="Conferences, school trips, weddings and funerals: tell us and we'll plan it." label="Send an enquiry" href="/enquire?service=packages" />
    </>
  );
}
