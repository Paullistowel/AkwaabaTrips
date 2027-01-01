import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { photos } from "@/lib/photos";
import { packageCategories } from "@/lib/content";
import { PageHero } from "@/components/page/PageHero";
import { CtaBand } from "@/components/page/CtaBand";
import { buttonClass } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "Ghana Trips",
  description: "Trips within Ghana with flights, stays and transfers arranged together.",
};

export default function PackagesPage() {
  return (
    <>
      <PageHero symbol="nkyinkyim"
        title="Trips within Ghana"
        text="Tell us the kind of trip you want. We put the flights, stays and transfers together around your dates and budget."
        photo={photos.mole}
        crumbs={[{ label: "Ghana trips" }]}
      />
      <section className="bg-ivory section">
        <div className="container-st space-y-4 sm:space-y-6">
          <p className="mb-5 max-w-3xl font-display text-xl sm:mb-10 leading-snug text-midnight sm:text-3xl">Every trip is planned on request. We prepare the itinerary, what it includes and a quotation for you.</p>
          {packageCategories.map((p, i) => (
              <article key={p.slug} id={p.slug} className="group grid scroll-mt-24 sm:max-lg:grid-cols-[2fr_3fr] overflow-hidden rounded-[1.25rem] bg-white ring-1 ring-mist lg:grid-cols-[1.25fr_1fr]">
                <div data-motion={i % 2 ? "right" : "left"} className={`relative min-h-36 overflow-hidden sm:min-h-64 lg:min-h-[22rem] ${i % 2 ? "lg:order-2" : ""}`}>
                  <Image src={p.image.src} alt={p.image.alt} fill sizes="(min-width:1024px) 55vw, 100vw" className="object-cover transition-transform duration-[1.6s] ease-premium group-hover:scale-105" />
                </div>
                <div data-motion="rise" data-delay="250" className="flex flex-col justify-center p-4 sm:p-8 lg:p-12">
                  <p className="text-sm font-semibold text-graphite/80 sm:text-base">{p.label}</p>
                  <h2 className="mt-1 h-sub sm:mt-3 text-midnight">{p.title}</h2>
                  <p className="mt-2 max-w-md text-[0.95rem] leading-relaxed sm:mt-4 sm:text-base text-graphite/85">{p.summary}</p>
                  <Link href={`/enquire?service=packages&category=${p.slug}`} className={buttonClass("navy", "md", "mt-3.5 self-start sm:mt-7")}>
                    Plan this trip<span className="sr-only">: {p.label}</span> <ArrowRight className="size-4" />
                  </Link>
                </div>
              </article>
          ))}
        </div>
      </section>
      <CtaBand title="Have something different in mind?" text="Conferences, school trips, weddings and funerals: tell us and we'll plan it." label="Send an enquiry" href="/enquire?service=packages" />
    </>
  );
}
