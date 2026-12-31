import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { photos } from "@/lib/photos";
import { getAirports, getRoutes } from "@/lib/server/catalog";
import { PageHero } from "@/components/page/PageHero";
import { BookingSearch } from "@/components/booking/BookingSearch";
import { RouteMap } from "@/components/page/RouteMap";
import { FlightStatus, RouteList } from "@/components/page/RouteList";
import { Steps, enquirySteps } from "@/components/page/Steps";
import { buttonClass } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Domestic Flights", description: "Domestic flight booking assistance within Ghana: Accra, Kumasi, Tamale, Takoradi, Sunyani, Wa, Navrongo/Paga and Yendi." };

export default async function FlightsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { from, to } = await searchParams;
  const [airports, routes] = await Promise.all([getAirports(), getRoutes()]);
  const known = (s?: string) => (airports.some((a) => a.slug === s) ? s : undefined);
  const prefill = { ...(known(from) && { from: known(from)! }), ...(known(to) && { to: known(to)! }) };

  return (
    <>
      <PageHero
        title="Domestic flights in Ghana"
        text="Send us your route and dates. We check the airlines' current schedules and fares, then help you book."
        photo={photos.passionAir}
        crumbs={[{ label: "Flights" }]}
        overlap={<div id="search" className="scroll-mt-28"><BookingSearch key={`${from}-${to}`} only initialTab="flights" prefill={prefill} /></div>}
      />
      <section aria-labelledby="airports" className="bg-ivory py-20 lg:py-28">
        <div className="container-st">
          <h2 id="airports" className="font-display text-4xl text-midnight sm:text-5xl">Eight places we help you reach</h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-graphite/80">These are the locations in the Ghana Civil Aviation Authority&apos;s airport directory. Not all of them have scheduled passenger flights, so each one shows what we know today.</p>
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {airports.map((a) => {
              const open = a.enquiries_enabled && a.service_status !== "unavailable";
              return (
                <li key={a.slug} data-motion="rise" className="flex flex-col overflow-hidden rounded-[1.1rem] bg-white ring-1 ring-mist">
                  <div className="relative aspect-[4/3] bg-navy">{a.image_src && <Image src={a.image_src} alt={a.image_alt ?? a.city} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="object-cover" />}</div>
                  <div className="flex flex-1 flex-col p-5">
                    <div><FlightStatus value={a.service_status} /></div>
                    <h3 className="mt-3 font-display text-2xl leading-tight text-midnight">{a.city}</h3>
                    <p className="mt-1 text-sm text-graphite/80">{a.region} Region</p>
                    <p className="mt-3 text-[0.95rem] font-semibold text-midnight">{a.name}{a.code && ` (${a.code})`}</p>
                    <p className="mt-2 text-[0.95rem] leading-relaxed text-graphite/80">{a.description}</p>
                    <p className="mt-3 text-sm leading-relaxed text-graphite/80">{a.status_note}</p>
                    <div className="mt-auto pt-5">
                      {open ? <Link href={a.slug === "accra" ? "/flights?from=accra#search" : `/flights?from=accra&to=${a.slug}#search`} className={buttonClass("outline-dark", "md", "w-full")}>Enquire about flights</Link> : <p className="text-sm font-semibold text-graphite/75">Enquiries closed for now</p>}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <section aria-labelledby="routes" className="bg-white py-20 lg:py-28">
        <div className="container-st grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
          <div>
            <h2 id="routes" className="font-display text-4xl text-midnight sm:text-5xl">Domestic routes</h2>
            <p className="mt-5 max-w-md leading-relaxed text-graphite/80">Pick a route to fill in the search. Need another pair of cities? Choose any two airports above and we&apos;ll advise on the best way.</p>
            <RouteMap routes={routes} className="mt-10 w-full max-w-md" />
          </div>
          <RouteList routes={routes} />
        </div>
      </section>
      <InternationalNotice />
      <Steps title="How flight assistance works" steps={enquirySteps("flight")} />
    </>
  );
}

function InternationalNotice() {
  return (
    <section aria-labelledby="intl" className="bg-mist py-14">
      <div className="container-st flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 id="intl" className="text-xl font-bold text-midnight">International Flight Bookings Currently Unavailable</h2>
          <p className="mt-2 max-w-2xl text-graphite/85">We currently focus on domestic air travel within Ghana, so we can&apos;t take international flight requests.</p>
        </div>
        <Link href="/flights/international" className={buttonClass("outline-dark", "md", "self-start whitespace-nowrap")}>Read more</Link>
      </div>
    </section>
  );
}
