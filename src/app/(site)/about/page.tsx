import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { photos } from "@/lib/photos";
import { site } from "@/lib/site";
import { PageHero } from "@/components/page/PageHero";
import { adinkra, type AdinkraName } from "@/lib/adinkra";
import { Adinkra } from "@/components/ui/Adinkra";
import { KenteCloth } from "@/components/ui/Weave";
import { CtaBand } from "@/components/page/CtaBand";

export const metadata: Metadata = { title: "About", description: site.description };

const services = [
  ["Flight booking assistance", "Domestic flights within Ghana. International bookings are currently not offered.", "/flights"],
  ["Hotel reservations", "Hotels and guest houses across the country, reserved on your behalf.", "/hotels"],
  ["Apartment reservations", "Short stays, Airbnb-style homes and group accommodation, especially around KNUST.", "/apartments"],
  ["Airport transfers", "Pickups and drop-offs, from one passenger to a full coach.", "/transfers"],
];
const promises = [
  ["A request is not a booking", "We tell you clearly when something is only requested and when it is confirmed."],
  ["Rates on request", "Rates change with your dates, so we check the current one and send you a quotation."],
  ["Real photographs", "Hotel photos show the actual hotel. Sample listings are always labelled."],
];

export default function AboutPage() {
  return (
    <>
      <PageHero symbol="gye-nyame" title="Akwaaba means welcome" text="Akwaaba Trips is a Ghanaian travel agency for flights, stays and transfers inside Ghana." photo={photos.accraBlackStar} crumbs={[{ label: "About" }]} />
      <section className="bg-white py-20 lg:py-28">
        <div className="container-st grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.1rem] lg:sticky lg:top-28 lg:self-start"><Image src={photos.capeCoastCastle.src} alt={photos.capeCoastCastle.alt} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" /></div>
          <div>
            <h2 className="h-section text-midnight">One team for the whole trip</h2>
            <p className="mt-5 text-lg leading-relaxed text-graphite/85">A visit to KNUST can mean a flight to Kumasi, a car at the airport and two nights in Ayeduase. You can ask us for all three and deal with the same people throughout.</p>
            <ul className="mt-9 divide-y divide-midnight/10 border-y border-midnight/10">
              {services.map(([t, d, h]) => <li key={t} data-motion="rise" className="py-5"><Link href={h} className="text-lg font-bold text-midnight hover:underline">{t}</Link><p className="mt-1 text-graphite/80">{d}</p></li>)}
            </ul>
            <h2 className="mt-14 h-sub text-midnight">How we work</h2>
            <dl className="mt-6 space-y-6">{promises.map(([t, d]) => <div key={t} data-motion="rise" className="border-l-2 border-gold pl-5"><dt className="font-bold text-midnight">{t}</dt><dd className="mt-1 text-graphite/85">{d}</dd></div>)}</dl>
          </div>
        </div>
      </section>
      <KenteCloth />
      <section aria-label="Adinkra symbols" className="scroll-mt-20 bg-ivory py-20 lg:py-28" id="symbols">
        <div className="container-st">
          <h2 className="h-section text-midnight">The symbols on our cloth</h2>
          <p className="mt-4 max-w-xl leading-relaxed text-graphite/80">Adinkra are Akan symbols, each with its own meaning. These are the ones you&apos;ll see around this website.</p>
          <ul className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4 lg:gap-x-10">
            {Object.entries(adinkra).map(([key, a]) => (
              <li key={key}>
                <Adinkra name={key as AdinkraName} className="size-16 text-midnight sm:size-24" />
                <h3 className="mt-5 font-display text-2xl leading-tight text-midnight">{a.name}</h3>
                <p className="mt-1.5 text-graphite/80">{a.meaning}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand title="Where in Ghana are you going?" text="Send a request and we'll take it from there." />
    </>
  );
}
