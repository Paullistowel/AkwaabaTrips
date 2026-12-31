import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { BedDouble, Building2, Car, Plane } from "lucide-react";
import { photos } from "@/lib/photos";
import { findProperties, getAirports, getDestination, getDestinations } from "@/lib/server/catalog";
import { PageHero } from "@/components/page/PageHero";
import { PhotoCard } from "@/components/page/DestinationCard";
import { PropertyGrid } from "@/components/stays/PropertyCard";
import { buttonClass } from "@/components/ui/Button";

type Props = { params: Promise<{ slug: string }> };
/** Overseas guides from the previous version of the site. */
const retired = ["dubai", "london", "paris", "istanbul", "new-york", "johannesburg", "cape-town", "nairobi"];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await getDestination((await params).slug);
  return d ? { title: `${d.name}, ${d.region}`, description: d.intro } : {};
}

export default async function DestinationPage({ params }: Props) {
  const { slug } = await params;
  if (retired.includes(slug)) permanentRedirect("/flights/international");
  const [d, stays, airports, all] = await Promise.all([getDestination(slug), findProperties({ city: slug, limit: 6 }), getAirports(), getDestinations()]);
  if (!d) notFound();
  const airport = airports.find((a) => a.destination_slug === d.slug);
  const more = [...all.filter((x) => x.region_slug === d.region_slug), ...all].filter((x, i, arr) => x.slug !== d.slug && arr.findIndex((y) => y.slug === x.slug) === i).slice(0, 3);
  return (
    <>
      <PageHero eyebrow={`${d.region} Region`} title={d.name} text={d.descriptor} photo={d.image_src ? { src: d.image_src, alt: d.image_alt ?? d.name } : photos.accraAerial} crumbs={[{ label: "Destinations", href: "/destinations" }, { label: d.name }]} />
      <section className="bg-ivory py-16 lg:py-24">
        <div className="container-st grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
          <div>
            <p className="font-display text-3xl leading-snug text-midnight sm:text-4xl">{d.intro}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href={`/hotels?city=${d.slug}`} className={buttonClass("navy", "lg")}><BedDouble className="size-4" /> Hotels</Link>
              <Link href={`/apartments/browse?city=${d.slug}`} className={buttonClass("outline-dark", "lg")}><Building2 className="size-4" /> Apartments</Link>
              {airport && airport.enquiries_enabled && airport.service_status !== "unavailable" && <Link href={airport.slug === "accra" ? "/flights?from=accra#search" : `/flights?from=accra&to=${airport.slug}#search`} className={buttonClass("outline-dark", "lg")}><Plane className="size-4" /> Flights</Link>}
              <Link href="/transfers#request" className={buttonClass("outline-dark", "lg")}><Car className="size-4" /> Transfers</Link>
            </div>
          </div>
          {d.highlights.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-midnight">What to see</h2>
              <ul className="mt-3 divide-y divide-midnight/10 border-y border-midnight/10">{d.highlights.map((h) => <li key={h} data-motion="rise" className="py-4 font-display text-2xl text-midnight">{h}</li>)}</ul>
              {airport && <p className="mt-6 leading-relaxed text-graphite/85"><strong className="text-midnight">{airport.name}{airport.code && ` (${airport.code})`}.</strong> {airport.status_note}</p>}
            </div>
          )}
        </div>
      </section>
      {stays.length > 0 && <section className="bg-white py-16 lg:py-20"><div className="container-st"><h2 className="mb-8 font-display text-4xl text-midnight">Where to stay in {d.name}</h2><PropertyGrid items={stays} /></div></section>}
      <section className="bg-ivory py-16 lg:py-20"><div className="container-st"><h2 className="mb-8 font-display text-4xl text-midnight">Keep exploring</h2><div className="grid gap-5 md:grid-cols-3">{more.map((x) => <PhotoCard key={x.slug} href={`/destinations/${x.slug}`} src={x.image_src} alt={x.image_alt} title={x.name} kicker={x.region} />)}</div></div></section>
    </>
  );
}
