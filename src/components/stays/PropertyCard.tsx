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

/** In a list on a phone the card lies on its side, photo left; `tall` keeps the photo on top, for rows that swipe. */
export function PropertyCard({ p, dates, tall }: { p: Card; tall?: boolean; dates?: { checkIn?: string; checkOut?: string; guests?: string } }) {
  const query = toQuery({ ...dates });
  const href = `${propertyHref(p)}${query ? `?${query}` : ""}`;
  const hotel = p.category === "hotel";
  return (
    <article className={`group h-full overflow-hidden ${tall ? "flex flex-col" : "max-sm:grid max-sm:grid-cols-[7.25rem_1fr] sm:flex sm:flex-col"} rounded-[1.1rem] bg-white ring-1 ring-mist transition-shadow duration-500 hover:shadow-[0_30px_60px_-36px_rgba(6,21,46,0.45)]`}>
      <Link href={href} className={`relative block overflow-hidden bg-mist ${tall ? "aspect-[16/10] lg:aspect-[4/3]" : "sm:aspect-[4/3]"}`} tabIndex={-1} aria-hidden>
        {p.photo_src ? (
          <Image src={p.photo_src} alt="" fill sizes={`(min-width:1024px) 30vw, (min-width:640px) ${tall ? "21rem, 76vw" : "50vw, 8rem"}`} className="object-cover transition-transform duration-[1.4s] ease-premium group-hover:scale-105" />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center bg-navy p-3 text-center font-display text-lg text-white sm:p-6 sm:text-2xl">{p.name}</span>
        )}
        <span className="absolute left-2.5 top-2.5 flex flex-wrap gap-2 sm:left-3 sm:top-3">
          <span className={tall ? "" : "max-sm:hidden"}><StatusTag value={p.availability_status} /></span>
          {p.is_sample && <span className="rounded-full bg-gold px-2.5 py-1 text-xs font-bold text-midnight sm:px-3 sm:py-1.5">Sample<span className={tall ? "" : "max-sm:hidden"}> listing</span></span>}
        </span>
      </Link>
      <div className={`flex min-w-0 flex-1 flex-col sm:p-5 ${tall ? "p-4" : "p-3.5"}`}>
        <p className="text-[0.8rem] text-graphite/75 sm:text-sm">{p.hotel_class ? `${p.hotel_class} hotel` : propertyKinds[p.kind as PropertyKind]}</p>
        <h3 className="mt-0.5 font-display text-[1.3rem] leading-tight sm:mt-1 sm:text-2xl text-midnight">
          <Link href={href} className="hover:underline hover:decoration-gold hover:underline-offset-4">{p.name}</Link>
        </h3>
        <p className="mt-1 flex items-center gap-1.5 text-[0.85rem] sm:mt-2 sm:text-sm text-graphite/75">
          <MapPin className="size-4 shrink-0" strokeWidth={1.7} aria-hidden /> {[p.area, p.city !== p.area && p.city].filter(Boolean).join(", ") || p.region}
        </p>
        <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[0.85rem] text-graphite/80 empty:hidden sm:mt-3 sm:text-sm">
          {p.bedrooms ? <li className="flex items-center gap-1.5"><BedDouble className="size-4" strokeWidth={1.6} aria-hidden /> {plural(p.bedrooms, "bedroom")}</li> : null}
          {p.max_guests ? <li className="flex items-center gap-1.5"><Users className="size-4" strokeWidth={1.6} aria-hidden /> Up to {p.max_guests}</li> : null}
          {p.rating != null && <li className="flex items-center gap-1.5"><Star className="size-4 fill-gold text-gold" aria-hidden /> {p.rating} ({plural(p.review_count, "review")})</li>}
          {p.distance_knust_km != null && <li>{p.distance_knust_km} km from KNUST</li>}
        </ul>
        {p.amenities.length > 0 && <p className="mt-1.5 line-clamp-1 text-[0.85rem] text-graphite/75 sm:mt-3 sm:text-sm">{p.amenities.slice(0, 4).join(", ")}</p>}
        <div className="mt-auto pt-2.5 sm:pt-5">
          <p className={`text-midnight sm:border-t sm:border-mist sm:pt-4 ${tall ? "border-t border-mist pt-2.5" : "flex flex-wrap items-center gap-x-2 text-[0.85rem] sm:text-base"}`}>
            <span className="font-semibold">Rate on request</span>
            {!tall && p.availability_status !== "on_request" && <span className="flex items-center gap-1.5 text-graphite/80 sm:hidden"><span aria-hidden className={`size-2 rounded-full ${status[p.availability_status][1]}`} /> {status[p.availability_status][0]}</span>}
          </p>
          <div className="mt-2.5 flex gap-2 sm:mt-4 sm:flex-wrap">
            <Link href={href} className={buttonClass("outline-dark", "md", "flex-1 whitespace-nowrap max-sm:px-2!")} aria-label={`View ${p.name}`}><span>View<span className="max-sm:hidden">{hotel ? " Details" : " Apartment"}</span></span></Link>
            {p.availability_status !== "unavailable" && (
              <Link href={`${href}#reserve`} className={buttonClass("navy", "md", "flex-1 whitespace-nowrap max-sm:px-2!")} aria-label={`${hotel ? "Book" : "Reserve"} ${p.name}`}>{hotel ? "Book Now" : "Reserve"}</Link>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/** `more` names the place: a last tile then fills the row and offers to look for other stays there. */
export function PropertyGrid({ items, dates, more, swipe }: { items: Card[]; more?: string; /** One row to swipe through on phones and tablets. */ swipe?: boolean; dates?: { checkIn?: string; checkOut?: string; guests?: string } }) {
  return (
    <ul className={swipe ? "swipe lg:grid lg:grid-cols-3 lg:gap-5" : "grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"}>
      {items.map((p) => (
        <li key={p.id} data-motion="rise"><PropertyCard p={p} dates={dates} tall={swipe} /></li>
      ))}
      {more && items.length % 3 !== 0 && (
        <li data-motion="rise" className={`${items.length % 2 ? "" : "sm:col-span-2"} ${items.length % 3 === 1 ? "lg:col-span-2" : "lg:col-span-1"}`}>
          <div data-glow className="relative flex h-full min-h-44 flex-col items-start justify-end overflow-hidden rounded-[1.1rem] bg-midnight p-5 text-white sm:min-h-64 lg:p-10">
            <AdinkraField name="aban" className="text-gold" />
            <p className="relative font-display text-2xl leading-tight lg:text-4xl">Looking for somewhere else in {more}?</p>
            <Link href="/enquire" className={buttonClass("gold", "md", "relative mt-4 lg:mt-6")}>Ask us to find it</Link>
          </div>
        </li>
      )}
    </ul>
  );
}
