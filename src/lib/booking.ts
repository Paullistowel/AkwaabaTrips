import { z } from "zod";

/**
 * Shared booking model (client + server).
 *
 * Every submission is a *request*: the agency verifies it before anything is confirmed.
 * Flights are domestic only, so airports are referenced by slug and checked against the
 * airports table on the server; an international route cannot be expressed.
 */

export const services = ["flights", "hotels", "apartments", "transfers"] as const;
export type Service = (typeof services)[number];
export type BookingService = Service | "packages" | "general";

export const serviceLabels: Record<BookingService, string> = {
  flights: "Domestic flight",
  hotels: "Hotel reservation",
  apartments: "Apartment reservation",
  transfers: "Airport transfer",
  packages: "Ghana trip",
  general: "General enquiry",
};

export const bookingStatuses = ["pending", "under_review", "awaiting_payment", "confirmed", "completed", "cancelled"] as const;
export type BookingStatus = (typeof bookingStatuses)[number];
export const statusLabels: Record<BookingStatus, string> = {
  pending: "Pending",
  under_review: "Under review",
  awaiting_payment: "Awaiting payment",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};
/** What each status means to the customer. */
export const statusMeaning: Record<BookingStatus, string> = {
  pending: "We have your request. Nothing is booked yet.",
  under_review: "We're checking availability and prices. Nothing is booked yet.",
  awaiting_payment: "Your option is ready. It will be confirmed once payment is agreed with us.",
  confirmed: "Your booking has been verified and confirmed by our team.",
  completed: "This booking is complete. Thank you for travelling with us.",
  cancelled: "This booking has been cancelled.",
};

export const stayPurposes = ["House party or event", "Friends or group stay", "Family stay", "Weekend getaway", "Study or KNUST visit", "Work trip"] as const;

export const transferTypes = {
  pickup: { label: "Airport pickup", text: "From the terminal to any address." },
  dropoff: { label: "Airport drop-off", text: "From your address to the terminal." },
  hotel_to_airport: { label: "Hotel to airport", text: "Collected from your hotel in time for check-in." },
  airport_to_apartment: { label: "Airport to apartment", text: "Straight to the door of your short stay." },
  private: { label: "Private vehicle", text: "A vehicle for your party only." },
  group: { label: "Group transport", text: "Larger parties travelling together." },
} as const;
export type TransferType = keyof typeof transferTypes;
/** Whether the airport is the destination (true) or the starting point (false). */
export const towardsAirport = (t: string) => t === "dropoff" || t === "hotel_to_airport";

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date")
  .refine((d) => !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d), "Choose a valid date");
/** Ghana is on GMT all year, so the UTC date is the local date. */
export const today = () => new Date().toISOString().slice(0, 10);
export const addDays = (n: number, from = today()) => new Date(Date.parse(from) + n * 86_400_000).toISOString().slice(0, 10);
export const nightsBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
const notPast = (d: string) => d >= today();
const count = (min: number, max: number) => z.coerce.number().int().min(min).max(max);
const optional = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));

export const flightSearch = z
  .object({
    service: z.literal("flights"),
    trip: z.enum(["return", "oneway"]),
    from: z.string().trim().min(2, "Choose a departure airport").max(60),
    to: z.string().trim().min(2, "Choose an arrival airport").max(60),
    depart: isoDate.refine(notPast, "Departure date can't be in the past"),
    return: isoDate.optional().or(z.literal("")),
    adults: count(1, 9),
    children: count(0, 8),
    infants: count(0, 4),
    airline: optional(60),
  })
  .superRefine((v, ctx) => {
    if (v.from === v.to) ctx.addIssue({ code: "custom", path: ["to"], message: "Choose two different airports" });
    if (v.trip === "return") {
      if (!v.return) ctx.addIssue({ code: "custom", path: ["return"], message: "Choose a return date" });
      else if (v.return < v.depart) ctx.addIssue({ code: "custom", path: ["return"], message: "Return must be after departure" });
    }
    if (v.infants > v.adults) ctx.addIssue({ code: "custom", path: ["infants"], message: "Each infant needs an accompanying adult" });
  });

const staySearch = <S extends "hotels" | "apartments">(service: S) =>
  z
    .object({
      service: z.literal(service),
      /** Slug of a listed property, or a free-text destination when the customer wants us to find one. */
      property: optional(120),
      room: z.coerce.number().int().positive().optional(),
      destination: optional(120),
      checkIn: isoDate.refine(notPast, "Check-in can't be in the past"),
      checkOut: isoDate,
      adults: count(1, 60),
      children: count(0, 20),
      rooms: count(1, 20),
      purpose: z.enum(stayPurposes).optional().or(z.literal("")),
    })
    .refine((v) => v.checkOut > v.checkIn, { path: ["checkOut"], message: "Check-out must be after check-in" })
    .refine((v) => nightsBetween(v.checkIn, v.checkOut) <= 365, { path: ["checkOut"], message: "Stays are limited to 365 nights" })
    .refine((v) => v.property || (v.destination && v.destination.length >= 2), { path: ["destination"], message: "Where would you like to stay?" });

export const hotelSearch = staySearch("hotels");
export const apartmentSearch = staySearch("apartments");

export const transferSearch = z.object({
  service: z.literal("transfers"),
  type: z.enum(Object.keys(transferTypes) as [TransferType, ...TransferType[]]),
  airport: z.string().trim().min(2, "Choose an airport").max(60),
  pickup: z.string().trim().min(2, "Where should we collect you?").max(160),
  dropoff: z.string().trim().min(2, "Where are you heading?").max(160),
  date: isoDate.refine(notPast, "Date can't be in the past"),
  time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choose a time"),
  passengers: count(1, 60),
  luggage: count(0, 80),
  vehicle: z.coerce.number().int().positive().optional().or(z.literal("").transform(() => undefined)),
});

export type FlightSearch = z.infer<typeof flightSearch>;
export type StaySearch = z.infer<typeof hotelSearch> | z.infer<typeof apartmentSearch>;
export type TransferSearch = z.infer<typeof transferSearch>;
export type SearchParams = FlightSearch | StaySearch | TransferSearch;

export function schemaFor(service: Service) {
  return { flights: flightSearch, hotels: hotelSearch, apartments: apartmentSearch, transfers: transferSearch }[service];
}

/** First validation message per field, for inline display. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) out[String(issue.path[0] ?? "form")] ??= issue.message;
  return out;
}

export const fmtDate = (d?: string | null) =>
  d ? new Date(`${d.slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "";

export const money = (n: number | null | undefined) =>
  n == null ? "" : `GH₵ ${n.toLocaleString("en-GB", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Query params -> validated search, or null. Empty values are treated as absent. */
export function parseSearchFromQuery(q: Record<string, string | string[] | undefined>): SearchParams | null {
  const flat = Object.fromEntries(Object.entries(q).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]).filter(([, v]) => v !== ""));
  const service = flat.service as Service;
  if (!services.includes(service)) return null;
  const parsed = schemaFor(service).safeParse(flat);
  return parsed.success ? (parsed.data as SearchParams) : null;
}

export function toQuery(values: Record<string, unknown>) {
  return new URLSearchParams(
    Object.entries(values)
      .filter(([, v]) => v !== undefined && v !== null && v !== "")
      .map(([k, v]) => [k, String(v)]),
  ).toString();
}

/* ----------------------------- Booking submission ----------------------------- */

export const enquirySchema = z.object({
  service: z.enum([...services, "packages", "general"]),
  search: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
  packageCategory: z.string().max(60).optional(),
  name: z.string().trim().min(2, "Please enter your full name").max(120),
  email: z.string().trim().toLowerCase().email("Enter a valid email address").max(160),
  phone: z
    .string()
    .trim()
    .min(7, "Enter a phone number we can reach you on")
    .max(30)
    .regex(/^[+\d\s()-]+$/, "Use digits, spaces and + only"),
  contactPreference: z.enum(["email", "phone", "whatsapp"]),
  budget: optional(60),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
  consent: z.literal(true, { error: "Please confirm we may contact you about this request" }),
  /** Honeypot: must stay empty. */
  company: z.string().max(0).optional().or(z.literal("")),
});
export type EnquiryInput = z.infer<typeof enquirySchema>;
