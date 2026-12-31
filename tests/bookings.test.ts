import { beforeAll, describe, expect, it } from "vitest";
import { addDays, enquirySchema, type EnquiryInput } from "@/lib/booking";
import { createBooking, setBookingStatus } from "@/lib/server/bookings";
import { findProperties, getProperty } from "@/lib/server/catalog";
import { query } from "@/lib/server/db";
import { removeSamples } from "@/lib/server/seed";

const book = (service: string, search?: Record<string, string | number>, extra = {}) =>
  createBooking(enquirySchema.parse({ service, search, name: "Ama Test", email: "Ama@Example.com", phone: "+233 200000000", contactPreference: "email", consent: true, ...extra }) as EnquiryInput);
const one = async (ref: string) => (await query<{ id: number; status: string; estimate: number | null; title: string }>("select * from bookings where reference = $1", [ref]))[0];
const flight = { service: "flights", trip: "oneway", from: "accra", to: "kumasi", depart: addDays(5), adults: 1, children: 0, infants: 0 };
const transfer = { service: "transfers", type: "pickup", airport: "accra", pickup: "Terminal 3", dropoff: "12 Palm St, East Legon", date: addDays(3), time: "10:00", passengers: 2, luggage: 2 };
let apt: { id: number; slug: string };
const stay = (from: number, to: number, extra = {}) => ({ service: "apartments", property: apt.slug, checkIn: addDays(from), checkOut: addDays(to), adults: 1, children: 0, rooms: 1, ...extra });

beforeAll(async () => {
  [apt] = await query<{ id: number; slug: string }>("select id, slug from properties where category = 'apartment' and listing_status = 'approved' order by id limit 1");
  await query("update properties set price_per_night = 300, max_guests = 4, availability_status = 'available' where id = $1", [apt.id]);
});

describe("seed", () => {
  it("covers all regions and airports, with no invented prices on real hotels", async () => {
    expect(await query("select 1 from regions")).toHaveLength(16);
    expect(await query("select 1 from airports")).toHaveLength(8);
    expect(await query("select 1 from properties where category = 'hotel' and price_per_night is not null")).toHaveLength(0);
    expect(await query("select 1 from properties where category = 'apartment' and not is_sample")).toHaveLength(0);
    expect(await query("select 1 from reviews")).toHaveLength(0);
  });
  it("never lists unapproved properties", async () => {
    const live = (await findProperties()).map((p) => p.slug);
    const hidden = await query<{ slug: string; category: "hotel" }>("select slug, category from properties where listing_status <> 'approved'");
    expect(hidden.length).toBeGreaterThan(0);
    for (const h of hidden) {
      expect(live).not.toContain(h.slug);
      expect(await getProperty(h.category, h.slug)).toBeNull();
    }
  });
});

describe("requests", () => {
  it("stores a flight enquiry without an invented fare", async () => {
    const b = await one(await book("flights", flight));
    expect(b).toMatchObject({ status: "pending", estimate: null, title: "Accra to Kumasi" });
    expect(await query("select 1 from flight_enquiries where booking_id = $1", [b.id])).toHaveLength(1);
  });
  it("refuses international airports and closed airports", async () => {
    await expect(book("flights", { ...flight, to: "london" })).rejects.toThrow(/International/);
    await query("update airports set enquiries_enabled = false where slug = 'kumasi'");
    await expect(book("flights", flight)).rejects.toThrow(/Kumasi/);
    await query("update airports set enquiries_enabled = true where slug = 'kumasi'");
    await query("update settings set value = 'off' where key = 'flight_enquiries'");
    await expect(book("flights", flight)).rejects.toThrow(/paused/);
    await query("update settings set value = 'on' where key = 'flight_enquiries'");
  });
  it("keeps one customer per email and never overwrites their saved details", async () => {
    await book("general", undefined, { name: "Someone Else" });
    expect(await query("select name from customers where email = 'ama@example.com'")).toEqual([{ name: "Ama Test" }]);
  });
  it("prices a transfer only when the area matches", async () => {
    const [{ id }] = await query<{ id: number }>("select id from vehicles order by sort limit 1");
    await query("insert into transfer_rates(vehicle_id, airport_slug, area, price) values ($1,'accra','East Legon',150)", [id]);
    expect((await one(await book("transfers", { ...transfer, vehicle: id }))).estimate).toBe(150);
    expect((await one(await book("transfers", { ...transfer, vehicle: id, dropoff: "Osu" }))).estimate).toBeNull();
    expect((await one(await book("transfers", transfer))).estimate).toBeNull();
    await expect(book("transfers", { ...transfer, vehicle: id, passengers: 50 })).rejects.toThrow(/carries up to/);
  });
});

describe("apartment calendar", () => {
  it("estimates cost and enforces capacity", async () => {
    expect((await one(await book("apartments", stay(40, 43)))).estimate).toBe(900);
    await expect(book("apartments", stay(40, 43, { adults: 5 }))).rejects.toThrow(/holds up to/);
  });
  it("confirming blocks nights, a clash is refused, cancelling reopens them", async () => {
    const a = await one(await book("apartments", stay(10, 13)));
    const b = await one(await book("apartments", stay(12, 15)));
    await setBookingStatus(a.id, "confirmed", null);
    await expect(setBookingStatus(b.id, "confirmed", null)).rejects.toThrow(/already blocked/);
    expect((await one((await query<{ reference: string }>("select reference from bookings where id = $1", [b.id]))[0].reference)).status).toBe("pending");
    await expect(book("apartments", stay(11, 12))).rejects.toThrow(/not available/);
    await expect(book("apartments", stay(13, 14))).resolves.toMatch(/^AT-/); // check-out day is free
    expect((await findProperties({ category: "apartment", checkIn: addDays(11), checkOut: addDays(12) })).map((p) => p.slug)).not.toContain(apt.slug);
    await setBookingStatus(a.id, "cancelled", null);
    await setBookingStatus(b.id, "confirmed", null);
    expect(await query("select 1 from booking_events where booking_id = $1", [a.id])).toHaveLength(3);
  });
  it("removing samples keeps the booking history", async () => {
    const before = await query("select 1 from bookings");
    await query("begin").catch(() => {});
    await removeSamples(query);
    expect(await query("select 1 from bookings")).toHaveLength(before.length);
    expect(await query("select 1 from properties where is_sample")).toHaveLength(0);
    await query("rollback").catch(() => {});
  });
});

describe("filters", () => {
  it("combine and only match known values", async () => {
    const hotels = await findProperties({ category: "hotel" });
    expect(hotels.length).toBeGreaterThan(0);
    expect((await findProperties({ category: "hotel", region: "ashanti" })).every((p) => p.region === "Ashanti")).toBe(true);
    expect(JSON.stringify([await findProperties(), await getProperty("apartment", apt.slug)])).not.toMatch(/price/);
    expect(await findProperties({ category: "hotel", rating: 4 })).toHaveLength(0);
    expect(await findProperties({ q: "%" })).toHaveLength(0);
    const pool = await findProperties({ category: "hotel", amenities: ["pool"] });
    expect(pool.length).toBeLessThanOrEqual(hotels.length);
  });
});
