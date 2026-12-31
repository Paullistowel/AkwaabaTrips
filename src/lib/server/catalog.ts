import "server-only";
import { query } from "./db";

/* Read side of the public site. Only approved listings are ever returned. */

export type Region = { slug: string; name: string; capital: string; blurb: string; image_src: string | null; image_alt: string | null };
export type Destination = { slug: string; name: string; region_slug: string; region: string; descriptor: string; intro: string; highlights: string[]; image_src: string | null; image_alt: string | null; featured: boolean };
export type Airport = {
  slug: string; code: string | null; city: string; name: string; region: string; region_slug: string; destination_slug: string | null; description: string;
  service_status: "scheduled" | "confirm" | "unavailable"; status_note: string; enquiries_enabled: boolean; image_src: string | null; image_alt: string | null;
};
export type Route = { id: number; from_airport: string; to_airport: string; from_city: string; to_city: string; from_code: string | null; to_code: string | null; service_status: Airport["service_status"]; airlines: string; note: string; popular: boolean; active: boolean };
export type Vehicle = { id: number; name: string; description: string; capacity: number; luggage: number; image_src: string | null; image_alt: string | null; active: boolean };
export type PhotoRow = { id: number; src: string; alt: string; credit: string };

export type PropertyCard = {
  id: number; slug: string; category: "hotel" | "apartment"; kind: string; name: string; area: string; city: string | null; region: string;
  hotel_class: string; price: number | null; max_guests: number | null; bedrooms: number | null; bathrooms: number | null; distance_knust_km: number | null;
  availability_status: "available" | "on_request" | "unavailable"; is_sample: boolean;
  photo_src: string | null; photo_alt: string | null; amenities: string[]; rating: number | null; review_count: number;
};

const cardSql = `
  select p.id, p.slug, p.category, p.kind, p.name, p.area, d.name as city, r.name as region, p.hotel_class,
    coalesce(p.price_per_night, (select min(hr.price_per_night) from hotel_rooms hr where hr.property_id = p.id and hr.active)) as price,
    p.max_guests, p.bedrooms, p.bathrooms, p.distance_knust_km, p.availability_status, p.is_sample,
    ph.src as photo_src, ph.alt as photo_alt,
    coalesce((select array_agg(a.label order by a.sort) from property_amenities pa join amenities a on a.slug = pa.amenity_slug where pa.property_id = p.id), '{}') as amenities,
    rv.rating, coalesce(rv.n, 0)::int as review_count
  from properties p
  join regions r on r.slug = p.region_slug
  left join destinations d on d.slug = p.destination_slug
  left join lateral (select src, alt from property_photos where property_id = p.id order by sort, id limit 1) ph on true
  left join lateral (select round(avg(rating), 1) as rating, count(*) as n from reviews where property_id = p.id and verified) rv on true
  where p.listing_status = 'approved'`;

export type Filters = {
  category?: "hotel" | "apartment"; q?: string; city?: string; region?: string; kinds?: string[]; area?: string; collection?: string; hotelClass?: string;
  guests?: number; min?: number; max?: number; amenities?: string[]; rating?: number; checkIn?: string; checkOut?: string; featured?: boolean; limit?: number;
};

export async function findProperties(f: Filters = {}): Promise<PropertyCard[]> {
  const where: string[] = [];
  const params: unknown[] = [];
  const add = (sql: string, v: unknown) => (params.push(v), where.push(sql.replaceAll("?", `$${params.length}`)));
  if (f.category) add("p.category = ?", f.category);
  if (f.q) add("(p.name ilike ? or p.area ilike ? or p.address ilike ? or d.name ilike ? or r.name ilike ?)", `%${f.q.replace(/[\\%_]/g, "\\$&")}%`);
  if (f.city) add("p.destination_slug = ?", f.city);
  if (f.region) add("p.region_slug = ?", f.region);
  if (f.kinds?.length) add("p.kind = any(?)", f.kinds);
  if (f.area) add("lower(p.area) = lower(?)", f.area);
  if (f.collection) add("? = any(p.collections)", f.collection);
  if (f.hotelClass) add("p.hotel_class = ?", f.hotelClass);
  // Unknown capacity stays in the results: the agency confirms it.
  if (f.guests) add("(p.max_guests is null or p.max_guests >= ?)", f.guests);
  if (f.amenities?.length) add("(select count(*) from property_amenities pa where pa.property_id = p.id and pa.amenity_slug = any(?)) = " + f.amenities.length, f.amenities);
  if (f.featured) where.push("p.featured");
  if (f.checkIn && f.checkOut && f.checkOut > f.checkIn) {
    params.push(f.checkIn, f.checkOut);
    where.push(`p.availability_status <> 'unavailable' and not exists (select 1 from availability_blocks b where b.property_id = p.id and b.start_date < $${params.length} and b.end_date > $${params.length - 1})`);
  }
  const outer: string[] = [];
  const addOuter = (sql: string, v: unknown) => (params.push(v), outer.push(sql.replace("?", `$${params.length}`)));
  // A price or rating filter only matches listings where that value is known.
  if (f.min) addOuter("price >= ?", f.min);
  if (f.max) addOuter("price <= ?", f.max);
  if (f.rating) addOuter("rating >= ?", f.rating);
  return query<PropertyCard>(
    `select * from (${cardSql}${where.map((w) => ` and ${w}`).join("")}) t ${outer.length ? `where ${outer.join(" and ")}` : ""}
     order by is_sample, (availability_status = 'unavailable'), name limit ${Math.min(f.limit ?? 200, 200)}`, params);
}

export type PropertyDetail = PropertyCard & {
  address: string; description: string; region_slug: string; destination_slug: string | null; check_in: string; check_out: string; house_rules: string; security_info: string;
  restaurant_info: string; pool_info: string; collections: string[]; price_per_night: number | null;
  photos: PhotoRow[]; rooms: { id: number; name: string; description: string; price_per_night: number | null; max_guests: number }[];
  reviews: { id: number; author: string; rating: number; body: string; source: string }[]; blocks: { start_date: string; end_date: string }[];
};

export async function getProperty(category: "hotel" | "apartment", slug: string): Promise<PropertyDetail | null> {
  const [card] = await query<PropertyDetail>(
    `select c.*, p.address, p.description, p.region_slug, p.destination_slug, p.check_in, p.check_out, p.house_rules, p.security_info, p.restaurant_info, p.pool_info, p.collections, p.price_per_night
     from (${cardSql} and p.category = $1 and p.slug = $2) c join properties p on p.id = c.id`, [category, slug]);
  if (!card) return null;
  const [photos, rooms, reviews, blocks] = await Promise.all([
    query<PhotoRow>("select id, src, alt, credit from property_photos where property_id = $1 order by sort, id", [card.id]),
    query<PropertyDetail["rooms"][number]>("select id, name, description, price_per_night, max_guests from hotel_rooms where property_id = $1 and active order by price_per_night nulls last, id", [card.id]),
    query<PropertyDetail["reviews"][number]>("select id, author, rating, body, source from reviews where property_id = $1 and verified order by created_at desc", [card.id]),
    query<PropertyDetail["blocks"][number]>("select start_date, end_date from availability_blocks where property_id = $1 and end_date >= current_date order by start_date", [card.id]),
  ]);
  return { ...card, photos, rooms, reviews, blocks };
}

export const getRegions = () => query<Region & { stays: number }>(
  "select r.*, (select count(*) from properties p where p.region_slug = r.slug and p.listing_status = 'approved')::int as stays from regions r order by sort");

const destSql = "select d.*, r.name as region from destinations d join regions r on r.slug = d.region_slug";
export const getDestinations = () => query<Destination>(`${destSql} order by d.sort`);
export const getDestination = async (slug: string) => (await query<Destination>(`${destSql} where d.slug = $1`, [slug]))[0] ?? null;

export const getAirports = () => query<Airport>("select a.*, r.name as region from airports a join regions r on r.slug = a.region_slug order by a.sort");
export const getRoutes = () => query<Route>(
  `select fr.*, f.city as from_city, t.city as to_city, f.code as from_code, t.code as to_code from flight_routes fr
   join airports f on f.slug = fr.from_airport join airports t on t.slug = fr.to_airport where fr.active order by fr.sort, fr.id`);
export const getVehicles = () => query<Vehicle>("select * from vehicles where active order by sort, id");
export const getAmenities = () => query<{ slug: string; label: string }>("select slug, label from amenities order by sort");
export const getTestimonials = () => query<{ id: number; author: string; body: string; source: string }>(
  "select id, author, body, source from reviews where property_id is null and verified and body <> '' order by created_at desc limit 3");
export const flightEnquiriesOpen = async () => (await query<{ value: string }>("select value from settings where key = 'flight_enquiries'"))[0]?.value !== "off";

/** Options for the booking panel. */
export async function searchOptions() {
  const [airports, destinations, vehicles, open] = await Promise.all([getAirports(), getDestinations(), getVehicles(), flightEnquiriesOpen()]);
  return {
    airports: airports.map((a) => ({ slug: a.slug, city: a.city, code: a.code, name: a.name, flights: open && a.enquiries_enabled && a.service_status !== "unavailable" })),
    destinations: destinations.map((d) => ({ slug: d.slug, name: d.name })),
    vehicles: vehicles.map((v) => ({ id: v.id, name: v.name, capacity: v.capacity })),
  };
}
export type SearchOptions = Awaited<ReturnType<typeof searchOptions>>;
