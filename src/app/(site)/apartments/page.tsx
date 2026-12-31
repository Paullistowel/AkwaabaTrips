import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { collections, knustAreas } from "@/lib/content";
import { photos } from "@/lib/photos";
import { findProperties } from "@/lib/server/catalog";
import { PageHero } from "@/components/page/PageHero";
import { PhotoCard } from "@/components/page/DestinationCard";
import { BookingSearch } from "@/components/booking/BookingSearch";
import { PropertyGrid } from "@/components/stays/PropertyCard";
import { Steps, enquirySteps } from "@/components/page/Steps";
import { buttonClass } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Stay in Kumasi: Apartments Near KNUST", description: "Short-stay apartments, Airbnb-style homes and group accommodation around KNUST and across Kumasi." };
export const dynamic = "force-dynamic";

export default async function ApartmentsPage() {
  const all = await findProperties({ category: "apartment" });
  const kumasi = all.filter((p) => p.city === "Kumasi").slice(0, 6);
  const count = (area: string) => all.filter((p) => p.area === area).length;
  return (
    <>
      <PageHero
        title={<>STAY IN KUMASI <span className="block text-gold-warm">Find your perfect getaway</span></>}
        text="Discover comfortable apartments, private stays and affordable accommodation around KNUST and across Kumasi."
        photo={photos.knustAerial}
        crumbs={[{ label: "Apartments" }]}
        overlap={<BookingSearch only initialTab="apartments" />}
      />
      <section aria-labelledby="areas" className="bg-ivory py-20 lg:py-24">
        <div className="container-st grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
          <div>
            <h2 id="areas" className="font-display text-4xl leading-tight text-midnight sm:text-5xl">Choose your side of campus</h2>
            <p className="mt-5 max-w-md leading-relaxed text-graphite/80">These are the neighbourhoods our customers ask for most when they visit KNUST. Pick one to see what is listed there.</p>
          </div>
          <ul className="grid self-start sm:grid-cols-2 sm:gap-x-10">
            {knustAreas.map((a) => (
              <li key={a} data-motion="rise" className="border-b border-midnight/15">
                <Link href={`/apartments/browse?area=${encodeURIComponent(a)}`} className="group flex items-center justify-between py-4">
                  <span className="font-display text-2xl text-midnight group-hover:underline group-hover:decoration-gold group-hover:underline-offset-4">{a}</span>
                  <span className="flex items-center gap-3 text-sm text-graphite/75">{count(a) ? `${count(a)} listed` : "Ask us"} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" /></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section aria-labelledby="collections" className="bg-white py-20 lg:py-24">
        <div className="container-st">
          <h2 id="collections" className="font-display text-4xl text-midnight sm:text-5xl">What kind of stay is it?</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {collections.map((c) => <PhotoCard key={c.slug} href={`/apartments/browse?collection=${c.slug}`} src={c.image.src} alt={c.image.alt} title={c.title} text={c.text} sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" />)}
          </div>
        </div>
      </section>
      {kumasi.length > 0 && (
        <section aria-labelledby="listed" className="bg-ivory py-20 lg:py-24">
          <div className="container-st">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
              <h2 id="listed" className="font-display text-4xl text-midnight sm:text-5xl">Listed in Kumasi</h2>
              <Link href="/apartments/browse" className={buttonClass("outline-dark", "md")}>All apartments <ArrowRight className="size-4" /></Link>
            </div>
            <PropertyGrid items={kumasi} />
          </div>
        </section>
      )}
      <section className="relative isolate overflow-hidden bg-midnight py-20 text-white lg:py-28">
        <Image src={photos.kumasiView.src} alt="" fill sizes="100vw" className="-z-10 object-cover opacity-30" />
        <div className="container-st max-w-none">
          <h2 className="max-w-2xl font-display text-4xl leading-tight sm:text-5xl">Party, reunion or a big group?</h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-white/90">Not every owner allows events. Tell us the numbers and the plan, and we&apos;ll agree capacity, price and rules with the owner first.</p>
          <Link href="/apartments/group-getaways" className={buttonClass("gold", "lg", "mt-8")}>Send a group enquiry</Link>
        </div>
      </section>
      <Steps title="How an apartment reservation works" steps={enquirySteps("stay")} />
    </>
  );
}
