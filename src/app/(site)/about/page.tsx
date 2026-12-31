import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { photos } from "@/lib/photos";
import { site } from "@/lib/site";
import { PageHero } from "@/components/page/PageHero";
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
  ["No invented prices", "If we don't have a confirmed rate we say so and send you a quotation."],
  ["Real photographs", "Hotel photos show the actual hotel. Sample listings are always labelled."],
];

export default function AboutPage() {
  return (
    <>
      <PageHero title="Akwaaba means welcome" text="Akwaaba Trips is a Ghanaian travel agency for flights, stays and transfers inside Ghana." photo={photos.accraBlackStar} crumbs={[{ label: "About" }]} />
      <section className="bg-white py-20 lg:py-28">
        <div className="container-st grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.1rem] lg:sticky lg:top-28 lg:self-start"><Image src={photos.capeCoastCastle.src} alt={photos.capeCoastCastle.alt} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" /></div>
          <div>
            <h2 className="font-display text-4xl leading-tight text-midnight sm:text-5xl">One team for the whole trip</h2>
            <p className="mt-5 text-lg leading-relaxed text-graphite/85">A visit to KNUST can mean a flight to Kumasi, a car at the airport and two nights in Ayeduase. You can ask us for all three and deal with the same people throughout.</p>
            <ul className="mt-9 divide-y divide-midnight/10 border-y border-midnight/10">
              {services.map(([t, d, h]) => <li key={t} data-motion="rise" className="py-5"><Link href={h} className="text-lg font-bold text-midnight hover:underline">{t}</Link><p className="mt-1 text-graphite/80">{d}</p></li>)}
            </ul>
            <h2 className="mt-14 font-display text-4xl text-midnight">How we work</h2>
            <dl className="mt-6 space-y-6">{promises.map(([t, d]) => <div key={t} data-motion="rise" className="border-l-2 border-gold pl-5"><dt className="font-bold text-midnight">{t}</dt><dd className="mt-1 text-graphite/85">{d}</dd></div>)}</dl>
          </div>
        </div>
      </section>
      <CtaBand title="Where in Ghana are you going?" text="Send a request and we'll take it from there." />
    </>
  );
}
