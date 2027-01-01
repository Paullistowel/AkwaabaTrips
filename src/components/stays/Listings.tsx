import Link from "next/link";
import { addDays, plural, toQuery, today } from "@/lib/booking";
import { collections, kindsFor, propertyKinds, stayAreas } from "@/lib/content";
import { findProperties, getAmenities, getDestinations, getRegions } from "@/lib/server/catalog";
import { buttonClass } from "@/components/ui/Button";
import { FilterBar } from "./FilterBar";
import { PropertyGrid } from "./PropertyCard";

export type ListingQuery = Record<string, string | string[] | undefined>;
const keys = ["q", "region", "city", "area", "collection", "checkIn", "checkOut", "guests", "class", "rating", "type", "amenities"] as const;

/** Filterable listing used by hotels, apartments and the nationwide directory. */
export async function Listings({ category, action, searchParams }: { category?: "hotel" | "apartment"; action: string; searchParams: ListingQuery }) {
  const v: Record<string, string> = {};
  for (const k of keys) {
    const raw = searchParams[k];
    const s = (Array.isArray(raw) ? raw[0] : raw)?.trim().slice(0, 200);
    if (s) v[k] = s;
  }
  const isDate = (s?: string) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && s >= today() ? s : undefined);
  const num = (s?: string) => (s && Number(s) > 0 && Number(s) < 1e7 ? Number(s) : undefined);
  const checkIn = isDate(v.checkIn);
  const checkOut = isDate(v.checkOut);

  const [items, regions, cities, amenities] = await Promise.all([
    findProperties({
      category, q: v.q, region: v.region, city: v.city, area: v.area, collection: v.collection, hotelClass: v.class, checkIn, checkOut,
      guests: num(v.guests) && Math.ceil(num(v.guests)!), rating: num(v.rating), kinds: v.type?.split(","), amenities: v.amenities?.split(","),
    }),
    getRegions(), getDestinations(), getAmenities(),
  ]);
  const kinds = category ? kindsFor[category] : (Object.keys(propertyKinds) as (keyof typeof propertyKinds)[]);
  const place = v.area ?? cities.find((c) => c.slug === v.city)?.name ?? regions.find((r) => r.slug === v.region)?.name;
  const noun = category === "hotel" ? "hotel" : category === "apartment" ? "apartment" : "place";
  const start = checkIn ?? addDays(14);
  const help = `/enquire?${toQuery({ service: category === "hotel" ? "hotels" : "apartments", destination: v.area || v.city || place || "kumasi", checkIn: start, checkOut: checkOut && checkOut > start ? checkOut : addDays(2, start), adults: Math.min(Number(v.guests) || 2, 60), children: 0, rooms: 1 })}`;

  return (
    <div id="results" className="grid scroll-mt-24 gap-4 lg:scroll-mt-28 lg:gap-8 lg:grid-cols-[17rem_1fr] xl:grid-cols-[19rem_1fr] xl:gap-10">
      <FilterBar
        key={JSON.stringify(v)}
        action={action}
        values={v}
        config={{
          regions: regions.map((r) => ({ value: r.slug, label: r.name })),
          cities: cities.map((c) => ({ value: c.slug, label: c.name, region: c.region_slug })),
          kinds: kinds.map((k) => ({ value: k, label: propertyKinds[k] })),
          classes: category === "hotel" ? ["5-star", "4-star", "3-star", "Boutique", "Budget"].map((c) => ({ value: c, label: c })) : undefined,
          collections: category === "apartment" ? collections.map((c) => ({ value: c.slug, label: c.title })) : undefined,
          areas: category === "apartment" ? stayAreas : undefined,
          amenities: amenities.filter((a) => ["wifi", "air-conditioning", "pool", "parking", "restaurant", "kitchen", "breakfast", "security", "beach"].includes(a.slug)).map((a) => ({ value: a.slug, label: a.label })),
        }}
      />
      <div>
        <p className="mb-3 text-graphite/80 sm:mb-5" role="status">
          <strong className="text-midnight">{plural(items.length, noun)}</strong>
          {place ? ` in ${place}` : " listed"}
          {checkIn && checkOut ? ", not blocked for your dates" : ""}
        </p>
        {items.length ? (
          <PropertyGrid items={items} dates={{ checkIn, checkOut, guests: v.guests }} />
        ) : (
          <div className="rounded-[1.1rem] bg-white p-5 ring-1 ring-mist sm:p-12">
            <h2 className="font-display text-2xl text-midnight sm:text-3xl">Nothing listed for this search yet</h2>
            <p className="mt-3 max-w-lg text-graphite/80">Our directory is growing. Tell us what you need and we&apos;ll look for a suitable {noun}{place ? ` in ${place}` : ""}, or clear the filters to see everything we have.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href={help} className={buttonClass("navy", "lg")}>Ask us to find one</Link>
              <Link href={action} className={buttonClass("outline-dark", "lg")}>Clear filters</Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
