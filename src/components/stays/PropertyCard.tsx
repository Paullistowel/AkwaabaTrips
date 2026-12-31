import Image from "next/image";
import Link from "next/link";
import { BedDouble, MapPin, Star, Users } from "lucide-react";
import { plural, toQuery } from "@/lib/booking";
import { propertyKinds, type PropertyKind } from "@/lib/content";
import type { PropertyCard as Card } from "@/lib/server/catalog";
import { AdinkraField } from "@/components/ui/Adinkra";
import { buttonClass } from "@/components/ui/Button";

export const propertyHref = (p: Pick<Card, "category" | "slug">) => `/${p.category === "hotel" ? "hotels" : "apartments"}/${p.slug}`;

const status = {
  available: ["Available", "bg-emerald-600"],
  on_request: ["Availability on request", "bg-midnight"],
  unavailable: ["Unavailable", "bg-red-700"],
} as const;

export function StatusTag({ value }: { value: Card["availability_status"] }) {
  const [label, dot] = status[value];
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-midnight">
      <span className={`size-2 rounded-full ${dot}`} aria-hidden /> {label}
    </span>
  );
}

export function PropertyCard({ p, dates }: { p: Card; dates?: { checkIn?: string; checkOut?: string; guests?: string } }) {
  const query = toQuery({ ...dates });
  const href = `${propertyHref(p)}${query ? `?${query}` : ""}`;
  const hotel = p.category === "hotel";
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.1rem] bg-white ring-1 ring-mist transition-shadow duration-500 hover:shadow-[0_30px_60px_-36px_rgba(6,21,46,0.45)]">
      <Link href={href} className="relative block aspect-[4/3] overflow-hidden bg-mist" tabIndex={-1} aria-hidden>
        {p.photo_src ? (
          <Image src={p.photo_src} alt="" fill sizes="(min-width:1024px) 30vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-[1.4s] ease-premium group-hover:scale-105" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center bg-navy p-6 text-center font-display text-2xl text-white">{p.name}</span>
        )}
        <span className="absolute left-3 top-3 flex flex-wrap gap-2">
          <StatusTag value={p.availability_status} />
          {p.is_sample && <span className="rounded-full bg-gold px-3 py-1.5 text-xs font-bold text-midnight">Sample listing</span>}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-sm text-graphite/75">{p.hotel_class ? `${p.hotel_class} hotel` : propertyKinds[p.kind as PropertyKind]}</p>
        <h3 className="mt-1 font-display text-2xl leading-tight text-midnight">
          <Link href={href} className="hover:underline hover:decoration-gold hover:underline-offset-4">{p.name}</Link>
        </h3>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-graphite/75">
          <MapPin className="size-4 shrink-0" strokeWidth={1.7} aria-hidden /> {[p.area, p.city !== p.area && p.city].filter(Boolean).join(", ") || p.region}
        </p>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-graphite/80">
          {p.bedrooms ? <li className="flex items-center gap-1.5"><BedDouble className="size-4" strokeWidth={1.6} aria-hidden /> {plural(p.bedrooms, "bedroom")}</li> : null}
          {p.max_guests ? <li className="flex items-center gap-1.5"><Users className="size-4" strokeWidth={1.6} aria-hidden /> Up to {p.max_guests}</li> : null}
          {p.rating != null && <li className="flex items-center gap-1.5"><Star className="size-4 fill-gold text-gold" aria-hidden /> {p.rating} ({plural(p.review_count, "review")})</li>}
          {p.distance_knust_km != null && <li>{p.distance_knust_km} km from KNUST</li>}
        </ul>
        {p.amenities.length > 0 && <p className="mt-3 line-clamp-1 text-sm text-graphite/75">{p.amenities.slice(0, 4).join(", ")}</p>}
        <div className="mt-auto pt-5">
          <p className="border-t border-mist pt-4 text-midnight">
            <span className="font-semibold">Rate on request</span>
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href={href} className={buttonClass("outline-dark", "md", "flex-1 whitespace-nowrap")} aria-label={`View ${p.name}`}>{hotel ? "View Details" : "View Apartment"}</Link>
            {p.availability_status !== "unavailable" && (
              <Link href={`${href}#reserve`} className={buttonClass("navy", "md", "flex-1 whitespace-nowrap")} aria-label={`${hotel ? "Book" : "Reserve"} ${p.name}`}>{hotel ? "Book Now" : "Reserve"}</Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/** `more` names the place: a last tile then fills the row and offers to look for other stays there. */
export function PropertyGrid({ items, dates, more }: { items: Card[]; more?: string; dates?: { checkIn?: string; checkOut?: string; guests?: string } }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((p) => (
        <li key={p.id} data-motion="rise"><PropertyCard p={p} dates={dates} /></li>
      ))}
      {more && items.length % 3 !== 0 && (
        <li data-motion="rise" className={`${items.length % 2 ? "" : "sm:col-span-2"} ${items.length % 3 === 1 ? "lg:col-span-2" : "lg:col-span-1"}`}>
          <div data-glow className="relative flex h-full min-h-64 flex-col items-start justify-end overflow-hidden rounded-[1.1rem] bg-midnight p-7 text-white sm:p-10">
            <AdinkraField name="aban" className="text-gold" />
            <p className="relative font-display text-3xl leading-tight sm:text-4xl">Looking for somewhere else in {more}?</p>
            <Link href="/enquire" className={buttonClass("gold", "lg", "relative mt-6")}>Ask us to find it</Link>
          </div>
        </li>
      )}
    </ul>
  );
}
