import "server-only";
import { randomInt } from "node:crypto";
import {
  type BookingService, type BookingStatus, type EnquiryInput, type FlightSearch, type SearchParams, type StaySearch, type TransferSearch,
  fmtDate, nightsBetween, plural, schemaFor, serviceLabels, services, statusLabels, towardsAirport, transferTypes, type Service,
} from "@/lib/booking";
import { packageCategories } from "@/lib/content";
import { query, tx, type Query } from "./db";

/** A problem the customer (or staff member) can act on; the message is shown as-is. */
export class BookingError extends Error {}

export type Resolved = {
  title: string;
  rows: { label: string; value: string }[];
  start?: string;
  end?: string;
  guests?: number;
  /** For staff only, never shown to customers. Null when no price is configured. */
  estimate: number | null;
  property?: { id: number; slug: string; name: string; is_sample: boolean };
  vehicleId?: number;
};

/** Checks a validated search against the database and describes it. Throws BookingError if it can't be requested. */
export async function resolveSearch(s: SearchParams, q: Query = query): Promise<Resolved> {
  if (s.service === "flights") return resolveFlight(s, q);
  if (s.service === "transfers") return resolveTransfer(s, q);
  return resolveStay(s, q);
}

async function resolveFlight(s: FlightSearch, q: Query): Promise<Resolved> {
  const [setting] = await q<{ value: string }>("select value from settings where key = 'flight_enquiries'");
  if (setting?.value === "off") throw new BookingError("Flight enquiries are paused at the moment. Please contact our team.");
  const found = await q<{ slug: string; city: string; code: string | null; service_status: string; enquiries_enabled: boolean }>(
    "select slug, city, code, service_status, enquiries_enabled from airports where slug = any($1)", [[s.from, s.to]]);
  const from = found.find((a) => a.slug === s.from);
  const to = found.find((a) => a.slug === s.to);
  if (!from || !to) throw new BookingError("International flight bookings are currently not offered. Please choose two airports in Ghana.");
  const closed = [from, to].find((a) => !a.enquiries_enabled || a.service_status === "unavailable");
  if (closed) throw new BookingError(`Flight enquiries for ${closed.city} are not available at the moment.`);
  const label = (a: typeof from) => (a!.code ? `${a!.city} (${a!.code})` : a!.city);
  const pax = [plural(s.adults, "adult"), s.children && plural(s.children, "child", "children"), s.infants && plural(s.infants, "infant")].filter(Boolean).join(", ");
  const back = s.trip === "return" && s.return ? s.return : undefined;
  return {
    title: `${from.city} to ${to.city}`,
    start: s.depart,
    end: back,
    guests: s.adults + s.children + s.infants,
    estimate: null,
    rows: [
      { label: "Route", value: `${label(from)} → ${label(to)}` },
      { label: "Trip", value: back ? "Round trip" : "One way" },
      { label: "Departure", value: fmtDate(s.depart) },
      ...(back ? [{ label: "Return", value: fmtDate(back) }] : []),
      { label: "Passengers", value: pax },
      { label: "Preferred airline", value: s.airline || "No preference" },
    ],
  };
}

async function resolveStay(s: StaySearch, q: Query): Promise<Resolved> {
  const nights = nightsBetween(s.checkIn, s.checkOut);
  const people = s.adults + s.children;
  const base = [
    { label: "Check-in", value: fmtDate(s.checkIn) },
    { label: "Check-out", value: `${fmtDate(s.checkOut)} · ${plural(nights, "night")}` },
    { label: "Guests", value: [plural(s.adults, "adult"), s.children && plural(s.children, "child", "children")].filter(Boolean).join(", ") },
    ...(s.purpose ? [{ label: "Type of stay", value: s.purpose }] : []),
  ];
  const common = { start: s.checkIn, end: s.checkOut, guests: people };

  if (!s.property) {
    const [d] = await q<{ name: string }>("select name from destinations where slug = $1", [s.destination]);
    const place = d?.name ?? s.destination!;
    return { ...common, title: `${s.service === "hotels" ? "Hotel" : "Apartment"} in ${place}`, estimate: null, rows: [{ label: "Destination", value: place }, ...base] };
  }

  const [p] = await q<{ id: number; slug: string; name: string; category: string; price_per_night: number | null; max_guests: number | null; availability_status: string; is_sample: boolean }>(
    "select id, slug, name, category, price_per_night, max_guests, availability_status, is_sample from properties where slug = $1 and listing_status = 'approved'", [s.property]);
  if (!p || p.category !== (s.service === "hotels" ? "hotel" : "apartment")) throw new BookingError("That property is no longer listed. Please choose another.");
  if (p.availability_status === "unavailable") throw new BookingError(`${p.name} is not taking reservations at the moment.`);

  let room: { id: number; name: string; price_per_night: number | null; max_guests: number } | undefined;
  if (s.room) {
    [room] = await q("select id, name, price_per_night, max_guests from hotel_rooms where id = $1 and property_id = $2 and active", [s.room, p.id]);
    if (!room) throw new BookingError("That room type is no longer offered. Please choose another.");
  }
  const units = s.service === "hotels" ? s.rooms : 1;
  const capacity = room ? room.max_guests * units : s.service === "apartments" ? p.max_guests : null;
  if (capacity && people > capacity) throw new BookingError(`${room ? `${plural(units, "room")} of this type hold` : `${p.name} holds`} up to ${plural(capacity, "guest")}. Please adjust your party.`);

  const blocked = await q("select 1 from availability_blocks where property_id = $1 and start_date < $3 and end_date > $2 limit 1", [p.id, s.checkIn, s.checkOut]);
  if (blocked.length) throw new BookingError(`${p.name} is not available for some of those nights. Please choose different dates.`);

  const rate = room?.price_per_night ?? p.price_per_night;
  return {
    ...common,
    title: p.name,
    property: { id: p.id, slug: p.slug, name: p.name, is_sample: p.is_sample },
    estimate: rate == null ? null : rate * nights * units,
    rows: [
      { label: s.service === "hotels" ? "Hotel" : "Apartment", value: p.name },
      ...(room ? [{ label: "Room type", value: room.name }] : []),
      ...base,
      ...(s.service === "hotels" ? [{ label: "Rooms", value: String(s.rooms) }] : []),
    ],
  };
}

async function resolveTransfer(s: TransferSearch, q: Query): Promise<Resolved> {
  const [airport] = await q<{ name: string; city: string }>("select name, city from airports where slug = $1", [s.airport]);
  if (!airport) throw new BookingError("Transfers are available at airports in Ghana only. Please choose one from the list.");
  let vehicle: { id: number; name: string; capacity: number } | undefined;
  let rate: { price: number; area: string } | undefined;
  if (s.vehicle) {
    [vehicle] = await q("select id, name, capacity from vehicles where id = $1 and active", [s.vehicle]);
    if (!vehicle) throw new BookingError("That vehicle is no longer offered. Please choose another.");
    if (s.passengers > vehicle.capacity) throw new BookingError(`${vehicle.name} carries up to ${plural(vehicle.capacity, "passenger")}. Please choose a larger vehicle.`);
    // A configured price applies only when the address names the priced area as a whole phrase.
    const place = ` ${norm(towardsAirport(s.type) ? s.pickup : s.dropoff)} `;
    const rates = await q<{ price: number; area: string }>("select price, area from transfer_rates where vehicle_id = $1 and airport_slug = $2 and active", [s.vehicle, s.airport]);
    rate = rates.filter((r) => place.includes(` ${norm(r.area)} `)).sort((a, b) => b.area.length - a.area.length)[0];
  }
  return {
    title: `${transferTypes[s.type].label}, ${airport.city}`,
    start: s.date,
    guests: s.passengers,
    vehicleId: vehicle?.id,
    estimate: rate?.price ?? null,
    rows: [
      { label: "Transfer", value: transferTypes[s.type].label },
      { label: "Airport", value: airport.name },
      { label: "Pickup", value: s.pickup },
      { label: "Destination", value: s.dropoff },
      { label: "When", value: `${fmtDate(s.date)} at ${s.time}` },
      { label: "Passengers", value: String(s.passengers) },
      { label: "Luggage", value: plural(s.luggage, "item") },
      { label: "Vehicle", value: vehicle?.name ?? "No preference" },
    ],
  };
}
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Non-sequential, unambiguous reference, e.g. AT-261231-7KQ4X. */
export function newReference(now = new Date()) {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const suffix = Array.from({ length: 5 }, () => alphabet[randomInt(alphabet.length)]).join("");
  return `AT-${now.toISOString().slice(2, 10).replace(/-/g, "")}-${suffix}`;
}

/** Stores a validated request and returns its reference. The search is re-validated here. */
export async function createBooking(input: EnquiryInput): Promise<string> {
  const isService = services.includes(input.service as Service);
  let search: SearchParams | null = null;
  if (isService) {
    const parsed = schemaFor(input.service as Service).safeParse(input.search ?? {});
    if (!parsed.success) throw new BookingError("Your booking details are incomplete or out of date. Please search again.");
    search = parsed.data as SearchParams;
  }
  const pkg = input.service === "packages" ? packageCategories.find((p) => p.slug === input.packageCategory) : undefined;

  return tx(async (q) => {
    const r: Resolved = search ? await resolveSearch(search, q) : { title: pkg?.label ?? serviceLabels[input.service], rows: [], estimate: null };
    // The email isn't verified, so an existing customer's saved name and phone are not overwritten.
    const [customer] = await q<{ id: number }>(
      "insert into customers(email, name, phone) values ($1,$2,$3) on conflict (email) do update set updated_at = now() returning id", [input.email, input.name, input.phone]);

    let booking: { id: number; reference: string } | undefined;
    for (let i = 0; i < 5 && !booking; i++) {
      [booking] = await q(
        `insert into bookings(reference, service, customer_id, contact_name, contact_phone, contact_preference, title, start_date, end_date, guests, estimate, budget, message, consent_at)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,now()) on conflict (reference) do nothing returning id, reference`,
        [newReference(), input.service, customer.id, input.name, input.phone, input.contactPreference, r.title, r.start ?? null, r.end ?? null, r.guests ?? null, r.estimate, input.budget || "", input.message || ""]);
    }
    if (!booking) throw new Error("Could not allocate a booking reference");
    const id = booking.id;

    if (search?.service === "flights") {
      const s = search;
      await q(
        "insert into flight_enquiries(booking_id, from_airport, to_airport, trip, depart, return_date, adults, children, infants, preferred_airline) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)",
        [id, s.from, s.to, s.trip, s.depart, r.end ?? null, s.adults, s.children, s.infants, s.airline || ""]);
    } else if (search?.service === "transfers") {
      const s = search;
      await q(
        "insert into transfer_requests(booking_id, transfer_type, airport_slug, pickup, dropoff, date, time, passengers, luggage, vehicle_id, instructions) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)",
        [id, s.type, s.airport, s.pickup, s.dropoff, s.date, s.time, s.passengers, s.luggage, r.vehicleId ?? null, input.message || ""]);
    } else if (search) {
      const s = search;
      await q(
        "insert into stay_reservations(booking_id, property_id, room_id, destination, check_in, check_out, adults, children, rooms, stay_purpose) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)",
        [id, r.property?.id ?? null, s.room ?? null, s.destination || "", s.checkIn, s.checkOut, s.adults, s.children, s.rooms, s.purpose || ""]);
    }
    await q("insert into booking_events(booking_id, status, note) values ($1,'pending','Request received from the website')", [id]);
    return booking.reference;
  });
}

/**
 * Moves a booking to a new status. Confirming an apartment stay blocks its nights on the
 * calendar (and is refused if they are already taken); cancelling releases them.
 */
export async function setBookingStatus(id: number, status: BookingStatus, userId: number | null, note = "") {
  await tx(async (q) => {
    const [b] = await q<{ status: BookingStatus; service: BookingService; reference: string }>("select status, service, reference from bookings where id = $1 for update", [id]);
    if (!b) throw new BookingError("Booking not found.");
    if (b.service === "apartments") {
      const [stay] = await q<{ property_id: number | null; check_in: string; check_out: string }>("select property_id, check_in, check_out from stay_reservations where booking_id = $1", [id]);
      if (status === "confirmed" && stay?.property_id) {
        await q("select 1 from properties where id = $1 for update", [stay.property_id]); // serialise confirmations per property
        const clash = await q(
          "select 1 from availability_blocks where property_id = $1 and start_date < $3 and end_date > $2 and booking_id is distinct from $4 limit 1",
          [stay.property_id, stay.check_in, stay.check_out, id]);
        if (clash.length) throw new BookingError("These nights are already blocked or booked for this apartment, so it can't be confirmed.");
        await q("insert into availability_blocks(property_id, booking_id, start_date, end_date, reason) values ($1,$2,$3,$4,$5) on conflict (booking_id) do nothing",
          [stay.property_id, id, stay.check_in, stay.check_out, `Booking ${b.reference}`]);
      } else if (status !== "confirmed" && status !== "completed") {
        await q("delete from availability_blocks where booking_id = $1", [id]);
      }
    }
    await q("update bookings set status = $2, updated_at = now() where id = $1", [id, status]);
    await q("insert into booking_events(booking_id, user_id, status, note) values ($1,$2,$3,$4)", [id, userId, status, note || `Status changed from ${statusLabels[b.status]} to ${statusLabels[status]}`]);
  });
}

export type Tracked = { reference: string; title: string; status: BookingStatus; start_date: string | null; end_date: string | null };
/** A customer's own booking, found only when the reference and the email address both match. */
export async function findTracked(reference: string, email: string): Promise<Tracked | undefined> {
  return (await query<Tracked>(
    `select b.reference, b.title, b.status, b.start_date, b.end_date from bookings b join customers c on c.id = b.customer_id
     where b.reference = $1 and c.email = $2`, [reference.trim().toUpperCase(), email.trim().toLowerCase()]))[0];
}
