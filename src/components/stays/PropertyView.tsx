import Link from "next/link";
import { Check, MapPin, Star } from "lucide-react";
import { addDays, plural, today } from "@/lib/booking";
import { propertyKinds, type PropertyKind } from "@/lib/content";
import { findProperties, type PropertyDetail } from "@/lib/server/catalog";
import { whatsappLink } from "@/lib/site";
import { buttonClass } from "@/components/ui/Button";
import { Gallery } from "./Gallery";
import { PropertyGrid, StatusTag } from "./PropertyCard";
import { ReserveCard } from "./ReserveCard";

type Q = Record<string, string | undefined>;

export async function PropertyView({ p, q }: { p: PropertyDetail; q: Q }) {
  const hotel = p.category === "hotel";
  const base = hotel ? "/hotels" : "/apartments/browse";
  const similar = (await findProperties({ category: p.category, region: p.region_slug, limit: 4 })).filter((x) => x.id !== p.id).slice(0, 3);
  const okDate = (s?: string) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) && s >= today() ? s : undefined);
  const checkIn = okDate(q.checkIn);
  const checkOut = okDate(q.checkOut);
  const location = [p.address || [p.area, p.city].filter(Boolean).join(", "), p.region].filter(Boolean).join(", ");
  const has = (label: string) => p.amenities.includes(label);
  // Anything the property hasn't confirmed is named as such rather than guessed.
  const ask = "To be confirmed with the property";
  const facts: [string, string][] = [
    ["Check-in", p.check_in || ask],
    ["Check-out", p.check_out || ask],
    ["Wi-Fi", has("Wi-Fi") ? "Yes" : ask],
    ["Air conditioning", has("Air conditioning") ? "Yes" : ask],
    ["Parking", has("Parking") ? "Yes" : ask],
    ...(hotel
      ? ([["Restaurant", p.restaurant_info || (has("Restaurant") ? "Yes" : ask)], ["Swimming pool", p.pool_info || (has("Swimming pool") ? "Yes" : ask)]] as [string, string][])
      : ([["Kitchen", has("Kitchen") ? "Yes" : ask], ["Swimming pool", p.pool_info || (has("Swimming pool") ? "Yes" : "Not listed")], ["Security", p.security_info || ask]] as [string, string][])),
    ["Maximum guests", p.max_guests ? String(p.max_guests) : ask],
    ...(p.distance_knust_km != null ? ([["Distance from KNUST", `${p.distance_knust_km} km`]] as [string, string][]) : []),
  ];
  const unknown = facts.filter(([, v]) => v === ask).map(([k]) => (k === "Wi-Fi" ? k : k.toLowerCase()));
  const wa = whatsappLink(`Hello, I'd like to ask about ${p.name}.`);

  return (
    <>
      <div className="h-20 bg-midnight lg:h-24" />
      <section className="bg-ivory pb-10 pt-3 sm:pt-8 lg:pb-20">
        <div className="container-st">
          <nav aria-label="Breadcrumb" className="text-sm text-graphite/80 [&_a]:inline-block [&_a]:py-2 sm:[&_a]:py-0">
            <Link href={hotel ? "/hotels" : "/apartments"} className="hover:underline">{hotel ? "Hotels" : "Apartments"}</Link>
            {p.city && p.destination_slug && <> / <Link href={`${base}?city=${p.destination_slug}`} className="hover:underline">{p.city}</Link></>}
          </nav>
          {p.is_sample && (
            <p className="mt-5 rounded-xl bg-gold px-5 py-4 font-semibold text-midnight">Sample listing. This is not a real property: it shows how apartments will appear. Its details are examples.</p>
          )}
          <div className="mb-4 mt-1 flex flex-col gap-3 sm:mb-7 sm:mt-5 sm:gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="font-display text-[2rem] leading-tight text-midnight sm:text-6xl">{p.name}</h1>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.95rem] sm:mt-3 sm:gap-x-5 sm:text-base text-graphite/85">
                <span>{p.hotel_class ? `${p.hotel_class} hotel` : propertyKinds[p.kind as PropertyKind]}</span>
                <span className="flex items-center gap-1.5"><MapPin className="size-4 shrink-0" aria-hidden /> {location}</span>
                {p.rating != null && <span className="flex items-center gap-1.5"><Star className="size-4 fill-gold text-gold" aria-hidden /> {p.rating} from {plural(p.review_count, "verified review")}</span>}
              </p>
            </div>
            <span className="self-start md:self-auto"><StatusTag value={p.availability_status} /></span>
          </div>
          <Gallery photos={p.photos} sample={p.is_sample} />
          {p.availability_status !== "unavailable" && <a href="#reserve" className={buttonClass("navy", "lg", "mt-3 w-full lg:hidden")}>{hotel ? "Choose dates and book" : "Choose dates and reserve"}</a>}

          <div className="mt-6 grid gap-8 lg:mt-12 lg:gap-12 lg:grid-cols-[1fr_24rem] lg:gap-16">
            <div className="min-w-0 space-y-7 lg:space-y-12">
              <div>
                <p className="max-w-2xl leading-relaxed sm:text-xl text-midnight">{p.description}</p>
                {!hotel && (p.bedrooms != null || p.bathrooms != null) && (
                  <p className="mt-4 text-graphite/85">{[p.bedrooms != null && plural(p.bedrooms, "bedroom"), p.bathrooms != null && plural(p.bathrooms, "bathroom"), p.max_guests && `up to ${plural(p.max_guests, "guest")}`].filter(Boolean).join(", ")}</p>
                )}
              </div>

              {p.rooms.length > 0 && (
                <div>
                  <h2 className="font-display text-2xl text-midnight sm:text-3xl">Room types</h2>
                  <ul className="mt-2.5 sm:mt-4 divide-y divide-midnight/10 border-y border-midnight/10">
                    {p.rooms.map((r) => (
                      <li key={r.id} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                        <div><p className="font-bold text-midnight">{r.name}</p><p className="text-sm text-graphite/80">{[r.description, `Up to ${plural(r.max_guests, "guest")}`].filter(Boolean).join(". ")}</p></div>
                        <p className="font-semibold text-midnight">Rate on request</p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div>
                <h2 className="font-display text-2xl text-midnight sm:text-3xl">Good to know</h2>
                <dl className="mt-2 sm:mt-4 grid gap-x-10 sm:grid-cols-2">
                  {facts.filter(([, v]) => v !== ask).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-6 border-b border-midnight/10 py-2.5 sm:py-3.5"><dt className="text-graphite/80">{k}</dt><dd className="text-right font-semibold text-midnight">{v}</dd></div>
                  ))}
                </dl>
                {unknown.length > 0 && <p className="mt-4 text-graphite/80">To be confirmed with the property: {unknown.join(", ")}.</p>}
              </div>

              {p.amenities.length > 0 && (
                <div>
                  <h2 className="font-display text-2xl text-midnight sm:text-3xl">Facilities</h2>
                  <ul className="mt-2.5 sm:mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-[0.95rem] sm:gap-x-10 sm:gap-y-3 sm:text-base lg:grid-cols-3">
                    {p.amenities.map((a) => <li key={a} className="flex items-center gap-2.5 text-midnight"><Check className="size-4 text-gold" strokeWidth={3} aria-hidden /> {a}</li>)}
                  </ul>
                </div>
              )}

              {(p.house_rules || !hotel) && (
                <div>
                  <h2 className="font-display text-2xl text-midnight sm:text-3xl">House rules</h2>
                  <p className="mt-3 max-w-2xl whitespace-pre-line leading-relaxed text-graphite/85">{p.house_rules || "We send you the house rules before you confirm."}</p>
                  {!hotel && <p className="mt-4 text-graphite/85">Planning a party or a large group? <Link href="/apartments/group-getaways" className="font-bold text-midnight underline underline-offset-4">Talk to us first</Link>.</p>}
                </div>
              )}

              {p.reviews.length > 0 && (
                <div>
                  <h2 className="font-display text-2xl text-midnight sm:text-3xl">Reviews</h2>
                  <ul className="mt-2.5 sm:mt-4 space-y-6">
                    {p.reviews.map((r) => (
                      <li key={r.id} className="border-l-2 border-gold pl-5"><p className="font-bold text-midnight">{r.rating} out of 5</p>{r.body && <p className="mt-1.5 leading-relaxed text-graphite/85">{r.body}</p>}<p className="mt-2 text-sm text-graphite/75">{[r.author, r.source].filter(Boolean).join(", ")}</p></li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="lg:sticky lg:top-24 lg:self-start">
              <ReserveCard
                property={{ slug: p.slug, category: p.category, name: p.name, maxGuests: p.max_guests, status: p.availability_status, sample: p.is_sample }}
                rooms={p.rooms}
                blocks={p.blocks}
                initial={{ checkIn, checkOut: checkOut && (!checkIn || checkOut > checkIn) ? checkOut : checkIn ? addDays(1, checkIn) : undefined, guests: Number(q.guests) || undefined }}
              />
              {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="mt-2 flex min-h-11 items-center justify-center text-center font-semibold sm:mt-4 text-midnight underline underline-offset-4">Ask about this place on WhatsApp</a>}
            </div>
          </div>
        </div>
      </section>
      {similar.length > 0 && (
        <section className="bg-white section"><div className="container-st"><h2 className="mb-5 h-section lg:mb-8 text-midnight">More in {p.region}</h2><PropertyGrid swipe items={similar} more={p.region} /></div></section>
      )}
    </>
  );
}
