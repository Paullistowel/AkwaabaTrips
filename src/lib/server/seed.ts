import "server-only";
import type { Query } from "./db";
import * as data from "./seed-data";

/** Loads reference data once. Later edits made in the dashboard are never overwritten. */
export async function seed(q: Query) {
  await q("lock table settings in exclusive mode");
  if ((await q("select 1 from settings where key = 'seeded'")).length) return;

  for (const [i, [slug, name, capital, blurb, src, alt]] of data.regions.entries())
    await q("insert into regions values ($1,$2,$3,$4,$5,$6,null,$7) on conflict do nothing", [slug, name, capital, blurb, src, alt, i]);
  for (const [i, d] of data.destinations.entries())
    await q("insert into destinations(slug,name,region_slug,descriptor,intro,highlights,image_src,image_alt,featured,sort) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) on conflict do nothing",
      [d.slug, d.name, d.region, d.descriptor, d.intro, d.highlights, d.src, d.alt, !!d.featured, i]);
  for (const [i, a] of data.airports.entries())
    await q("insert into airports(slug,code,city,name,region_slug,destination_slug,service_status,status_note,description,image_src,image_alt,sort) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) on conflict do nothing", [...a, i]);
  for (const [i, r] of data.routes.entries())
    await q("insert into flight_routes(from_airport,to_airport,service_status,airlines,note,popular,sort) values ($1,$2,$3,$4,$5,$6,$7) on conflict do nothing", [...r, i]);
  for (const [i, a] of data.amenities.entries()) await q("insert into amenities values ($1,$2,$3) on conflict do nothing", [...a, i]);
  for (const [i, v] of data.vehicles.entries())
    await q("insert into vehicles(name,capacity,luggage,description,image_src,image_alt,sort) values ($1,$2,$3,$4,$5,$6,$7) on conflict do nothing", [...v, i]);
  for (const h of data.hotels) await insertProperty(q, h);
  // Sample apartments help while developing; a production database starts without them.
  if (process.env.NODE_ENV !== "production") await loadSamples(q);
  await q("insert into settings values ('seeded', now()::text)");
}

export async function loadSamples(q: Query) {
  for (const s of data.sampleApartments) await insertProperty(q, s);
}
export async function removeSamples(q: Query) {
  await q("delete from properties where is_sample");
}

async function insertProperty(q: Query, p: data.SeedProperty) {
  const [row] = await q<{ id: number }>(
    `insert into properties(slug,category,kind,name,region_slug,destination_slug,area,address,description,hotel_class,price_per_night,max_guests,bedrooms,bathrooms,check_in,check_out,house_rules,security_info,restaurant_info,pool_info,collections,listing_status,source_note,featured,is_sample)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25) on conflict (slug) do nothing returning id`,
    [p.slug, p.category, p.kind, p.name, p.region, p.destination, p.area, p.address, p.description, p.hotelClass ?? "", p.price ?? null, p.guests ?? null, p.beds ?? null, p.baths ?? null, p.checkIn ?? "", p.checkOut ?? "", p.rules ?? "", p.security ?? "", p.restaurant ?? "", p.pool ?? "", p.collections ?? [], p.status, p.source, !!p.featured, !!p.sample]);
  if (!row) return;
  for (const [i, [src, alt]] of p.photos.entries()) await q("insert into property_photos(property_id,src,alt,sort) values ($1,$2,$3,$4)", [row.id, src, alt, i]);
  for (const a of p.amenities) await q("insert into property_amenities values ($1,$2)", [row.id, a]);
  for (const r of p.rooms ?? []) await q("insert into hotel_rooms(property_id,name) values ($1,$2)", [row.id, r]);
}
