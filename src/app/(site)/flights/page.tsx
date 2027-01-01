import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { photos } from "@/lib/photos";
import { routeImages } from "@/lib/content";
import { getAirports, getRoutes } from "@/lib/server/catalog";
import { PageHero } from "@/components/page/PageHero";
import { BookingSearch } from "@/components/booking/BookingSearch";
import { RouteStory } from "@/components/page/RouteStory";
import { FlightStatus } from "@/components/page/FlightStatus";
import { Steps, enquirySteps } from "@/components/page/Steps";
import { Fold } from "@/components/ui/Fold";
import { buttonClass } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Domestic Flights", description: "Domestic flight booking assistance within Ghana: Accra, Kumasi, Tamale, Takoradi, Sunyani, Wa, Navrongo/Paga and Yendi." };

export default async function FlightsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { from, to } = await searchParams;
  const [airports, routes] = await Promise.all([getAirports(), getRoutes()]);
  const known = (s?: string) => (airports.some((a) => a.slug === s) ? s : undefined);
  const prefill = { ...(known(from) && { from: known(from)! }), ...(known(to) && { to: known(to)! }) };

  return (
    <>
      <PageHero symbol="nkyinkyim"
        title="Domestic flights in Ghana"
        text="Send us your route and dates. We check the airlines' current schedules and fares, then help you book."
        photo={photos.passionAir}
        crumbs={[{ label: "Flights" }]}
        overlap={<div id="search" className="scroll-mt-28"><BookingSearch key={`${from}-${to}`} only initialTab="flights" prefill={prefill} /></div>}
      />
      <section aria-labelledby="airports" className="bg-ivory section">
        <div className="container-st">
          <h2 id="airports" className="h-section text-midnight">Eight places we help you reach</h2>
          <p className="mt-2 max-w-2xl text-[0.95rem] leading-relaxed sm:mt-4 sm:text-base text-graphite/80">These are the locations in the Ghana Civil Aviation Authority&apos;s airport directory. Not all of them have scheduled passenger flights, so each one shows what we know today.</p>
          {/* A list that unfolds on phones, cards from tablets up. */}
          <ul className="mt-5 divide-y divide-midnight/10 border-y border-midnight/10 sm:mt-10 sm:grid sm:grid-cols-2 sm:gap-5 sm:divide-y-0 sm:border-0 lg:grid-cols-4">
            {airports.map((a) => {
              const open = a.enquiries_enabled && a.service_status !== "unavailable";
              return (
                <li key={a.slug} className="sm:flex sm:flex-col sm:overflow-hidden sm:rounded-[1.1rem] sm:bg-white sm:ring-1 sm:ring-mist">
                  <Fold
                    className="flex flex-1 flex-col pb-4 sm:pb-0"
                    label={
                      <span className="flex items-center gap-3 py-2">
                        <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-navy">{a.image_src && <Image src={a.image_src} alt="" fill sizes="56px" className="object-cover" />}</span>
                        <span><span className="block font-display text-xl leading-tight text-midnight">{a.city}</span><span className="mt-1 block"><FlightStatus value={a.service_status} /></span></span>
                      </span>
                    }
                  >
                    <div className="relative hidden aspect-[4/3] bg-navy sm:block">{a.image_src && <Image src={a.image_src} alt={a.image_alt ?? a.city} fill sizes="(min-width:1024px) 25vw, 50vw" className="object-cover" />}</div>
                    <div className="flex flex-1 flex-col sm:p-5">
                      <div className="max-sm:hidden"><FlightStatus value={a.service_status} /></div>
                      <h3 className="mt-3 font-display text-2xl leading-tight text-midnight max-sm:sr-only">{a.city}</h3>
                      <p className="text-sm text-graphite/80 sm:mt-1">{a.region} Region</p>
                      <p className="mt-2 text-[0.95rem] font-semibold text-midnight sm:mt-3">{a.name}{a.code && ` (${a.code})`}</p>
                      <p className="mt-2 text-[0.95rem] leading-relaxed text-graphite/80">{a.description}</p>
                      <p className="mt-2 text-sm leading-relaxed text-graphite/80 sm:mt-3">{a.status_note}</p>
                      <div className="mt-auto pt-4 sm:pt-5">
                        {open ? <Link href={a.slug === "accra" ? "/flights?from=accra#search" : `/flights?from=accra&to=${a.slug}#search`} className={buttonClass("outline-dark", "md", "w-full")}>Enquire about flights</Link> : <p className="text-sm font-semibold text-graphite/75">Enquiries closed for now</p>}
                      </div>
                    </div>
                  </Fold>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
      <RouteStory title="Domestic routes" routes={routes} windows={routes} images={routeImages(airports)} detail />
      <InternationalNotice />
      <Steps title="How flight assistance works" steps={enquirySteps("flight")} />
    </>
  );
}

function InternationalNotice() {
  return (
    <section aria-labelledby="intl" className="bg-mist section-tight">
      <div className="container-st flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 id="intl" className="text-xl font-bold text-midnight">International Flight Bookings Currently Unavailable</h2>
          <p className="mt-2 max-w-2xl text-graphite/85">We currently focus on domestic air travel within Ghana, so we can&apos;t take international flight requests.</p>
        </div>
        <Link href="/flights/international" className={buttonClass("outline-dark", "md", "self-start whitespace-nowrap")}>Read more</Link>
      </div>
    </section>
  );
}
