import { describe, expect, it } from "vitest";
import { addDays, apartmentSearch, enquirySchema, fieldErrors, flightSearch, parseSearchFromQuery, transferSearch } from "@/lib/booking";
import { newReference } from "@/lib/server/bookings";

const flight = { service: "flights", trip: "oneway", from: "accra", to: "kumasi", depart: addDays(5), adults: 1, children: 0, infants: 0 };
const stay = { service: "apartments", destination: "kumasi", checkIn: addDays(5), checkOut: addDays(7), adults: 2, children: 0, rooms: 1 };
const errors = (r: { success: boolean; error?: Parameters<typeof fieldErrors>[0] }) => (r.success ? {} : fieldErrors(r.error!));

describe("search validation", () => {
  it("accepts valid searches", () => {
    expect(flightSearch.safeParse(flight).success).toBe(true);
    expect(apartmentSearch.safeParse(stay).success).toBe(true);
  });
  it("rejects bad flight searches", () => {
    expect(errors(flightSearch.safeParse({ ...flight, to: "accra" }))).toHaveProperty("to");
    expect(errors(flightSearch.safeParse({ ...flight, depart: addDays(-1) }))).toHaveProperty("depart");
    expect(errors(flightSearch.safeParse({ ...flight, trip: "return" }))).toHaveProperty("return");
    expect(errors(flightSearch.safeParse({ ...flight, trip: "return", return: addDays(4) }))).toHaveProperty("return");
    expect(errors(flightSearch.safeParse({ ...flight, infants: 2 }))).toHaveProperty("infants");
    expect(errors(flightSearch.safeParse({ ...flight, depart: "2027-02-30" }))).toHaveProperty("depart");
  });
  it("rejects bad stays and transfers", () => {
    expect(errors(apartmentSearch.safeParse({ ...stay, checkOut: stay.checkIn }))).toHaveProperty("checkOut");
    expect(errors(apartmentSearch.safeParse({ ...stay, destination: "" }))).toHaveProperty("destination");
    expect(errors(transferSearch.safeParse({ service: "transfers", type: "pickup", airport: "accra", pickup: "x", dropoff: "", date: addDays(1), time: "25:00", passengers: 0, luggage: 0 }))).toMatchObject({ pickup: expect.any(String), dropoff: expect.any(String), time: expect.any(String), passengers: expect.any(String) });
  });
  it("ignores unknown services in the address bar", () => {
    expect(parseSearchFromQuery({ service: "international" })).toBeNull();
    expect(parseSearchFromQuery({ ...flight, adults: "1", children: "0", infants: "0" } as Record<string, string>)).toMatchObject({ from: "accra" });
  });
  it("needs consent, a real email and a phone number", () => {
    const r = errors(enquirySchema.safeParse({ service: "general", name: "A", email: "x", phone: "abc", contactPreference: "email", consent: false }));
    expect(Object.keys(r).sort()).toEqual(["consent", "email", "name", "phone"]);
  });
  it("makes well-formed, distinct references", () => {
    const refs = Array.from({ length: 500 }, () => newReference());
    expect(new Set(refs).size).toBeGreaterThan(498);
    expect(refs.every((r) => /^AT-\d{6}-[A-HJ-NP-Z2-9]{5}$/.test(r))).toBe(true);
  });
});
