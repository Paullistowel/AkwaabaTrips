import type { Metadata } from "next";
import Link from "next/link";
import { Pencil } from "lucide-react";
import { photos } from "@/lib/photos";
import { packageCategories } from "@/lib/content";
import { money, parseSearchFromQuery, serviceLabels, services, toQuery, type SearchParams, type Service } from "@/lib/booking";
import { BookingError, resolveSearch, type Resolved } from "@/lib/server/bookings";
import { PageHero } from "@/components/page/PageHero";
import { BookingSearch } from "@/components/booking/BookingSearch";
import { EnquiryForm } from "@/components/booking/EnquiryForm";
import { buttonClass } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Make a Reservation", description: "Send a booking request and receive a reference.", robots: { index: false } };

type Q = Record<string, string | string[] | undefined>;

function editHref(s: SearchParams) {
  if (s.service === "flights") return `/flights?from=${s.from}&to=${s.to}#search`;
  if (s.service === "transfers") return `/transfers?${toQuery({ type: s.type, vehicle: s.vehicle })}#request`;
  const base = s.service === "hotels" ? "/hotels" : "/apartments";
  return s.property ? `${base}/${s.property}?${toQuery({ checkIn: s.checkIn, checkOut: s.checkOut, guests: s.adults + s.children })}#reserve` : s.purpose ? "/apartments/group-getaways" : s.service === "hotels" ? "/hotels" : "/apartments/browse";
}

export default async function EnquirePage({ searchParams }: { searchParams: Promise<Q> }) {
  const q = await searchParams;
  const requested = typeof q.service === "string" ? q.service : undefined;
  const isService = services.includes(requested as Service);
  const search = isService ? parseSearchFromQuery(q) : null;
  const category = typeof q.category === "string" ? packageCategories.find((p) => p.slug === q.category) : undefined;
  const service = search?.service ?? (requested === "packages" ? "packages" : "general");

  let resolved: Resolved | null = null;
  let problem = "";
  if (search) {
    try {
      resolved = await resolveSearch(search);
    } catch (e) {
      if (!(e instanceof BookingError)) throw e;
      problem = e.message;
    }
  } else if (isService && Object.keys(q).length > 1) problem = "Some details are missing or out of date. Please choose them again.";

  const choose = !search && requested !== "general" && requested !== "packages";

  return (
    <>
      <PageHero title={resolved ? "Your contact details" : "Make a reservation"} text={resolved ? "One more step. Check the summary, then tell us how to reach you." : "Choose a service to begin. You'll receive a booking reference when you send your request."} photo={photos.windowSunset} crumbs={[{ label: "Make a reservation" }]} />
      <section className="bg-ivory py-16 lg:py-24">
        <div className="container-st">
          {choose || problem ? (
            <div className="space-y-6">
              {problem && <p role="alert" className="rounded-xl bg-red-50 px-5 py-4 font-semibold text-red-800">{problem}{search && <Link href={editHref(search)} className="ml-2 underline underline-offset-4">Change details</Link>}</p>}
              <h2 className="font-display text-3xl text-midnight sm:text-4xl">What would you like to book?</h2>
              <BookingSearch tone="flat" initialTab={isService ? (requested as Service) : "flights"} />
              <p className="text-graphite/85">Something more complex? <Link href="/enquire?service=general" className="font-bold text-midnight underline underline-offset-4">Send a general enquiry</Link></p>
            </div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
              <aside className="lg:sticky lg:top-28 lg:self-start">
                <div className="rounded-[1.25rem] bg-midnight p-7 text-white sm:p-9">
                  <p className="font-semibold text-gold-warm">Your request</p>
                  <h2 className="mt-2 font-display text-3xl">{category ? category.label : serviceLabels[service]}</h2>
                  {resolved?.property?.is_sample && <p className="mt-4 rounded-lg bg-gold px-4 py-3 text-sm font-semibold text-midnight">This is a sample listing. We&apos;ll look for a similar real apartment.</p>}
                  {resolved ? (
                    <>
                      <dl className="mt-6 divide-y divide-white/15 border-y border-white/15">
                        {resolved.rows.map((row) => <div key={row.label} className="flex justify-between gap-6 py-3.5 text-[0.95rem]"><dt className="text-white/80">{row.label}</dt><dd className="text-right font-semibold">{row.value}</dd></div>)}
                      </dl>
                      <div className="mt-5 flex items-baseline justify-between gap-4">
                        <span className="text-white/80">{resolved.estimate != null ? "Estimated total" : "Price"}</span>
                        <span className="text-xl font-bold">{resolved.estimate != null ? money(resolved.estimate) : "Quoted by our team"}</span>
                      </div>
                      {resolved.estimateNote && <p className="mt-1 text-right text-sm text-white/80">{resolved.estimateNote}</p>}
                    </>
                  ) : <p className="mt-4 leading-relaxed text-white/85">{category ? category.summary : "Tell us about your trip in the message: places, dates, number of people and anything else that matters."}</p>}
                  {search && <Link href={editHref(search)} className="mt-6 inline-flex items-center gap-2 font-semibold text-gold hover:text-gold-warm"><Pencil className="size-3.5" /> Change details</Link>}
                </div>
                <p className="mt-5 px-2 text-sm leading-relaxed text-graphite/80">This is a booking request. It is not confirmed until our team has verified it and told you so.</p>
              </aside>
              <EnquiryForm
                service={service}
                search={search ? (Object.fromEntries(Object.entries(search).filter(([, v]) => v !== undefined && v !== "")) as Record<string, string | number>) : undefined}
                packageCategory={category?.slug}
                showBudget={!search || service === "hotels" || service === "apartments"}
                submitLabel={{ flights: "Send flight enquiry", hotels: "Request hotel reservation", apartments: "Request apartment reservation", transfers: "Request airport transfer", packages: "Send enquiry", general: "Send enquiry" }[service]}
                messageLabel={search ? (service === "transfers" ? "Special instructions" : "Anything else we should know?") : "Tell us about your trip"}
                messagePlaceholder={{ flights: "Flexibility on dates, baggage, passenger names…", hotels: "Room preferences, arrival time, special requests…", apartments: "Arrival time, visitors, events, questions about the rules…", transfers: "Flight number, child seats, landmarks near the address…", packages: "Where, when and who's travelling?", general: "Where, when and who's travelling?" }[service]}
              />
            </div>
          )}
          {!choose && !problem && !search && <Link href="/enquire" className={buttonClass("outline-dark", "md", "mt-10")}>Choose a specific service instead</Link>}
        </div>
      </section>
    </>
  );
}
