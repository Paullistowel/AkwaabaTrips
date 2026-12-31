"use server";

import type { BookingStatus } from "@/lib/booking";
import { query } from "./db";
import { clientIp, rateLimited } from "./rate-limit";

export type Tracked = { reference: string; title: string; status: BookingStatus; start_date: string | null; end_date: string | null; amount: number | null; estimate: number | null };
export type TrackState = { error?: string; booking?: Tracked };

/** Public status lookup. Needs both the reference and the matching email. */
export async function trackBooking(_: TrackState, fd: FormData): Promise<TrackState> {
  if (rateLimited(`track:${await clientIp()}`, 15)) return { error: "Too many attempts. Please try again in a few minutes." };
  const [booking] = await query<Tracked>(
    `select b.reference, b.title, b.status, b.start_date, b.end_date, b.amount, b.estimate from bookings b join customers c on c.id = b.customer_id
     where b.reference = $1 and c.email = $2`,
    [String(fd.get("reference") ?? "").trim().toUpperCase(), String(fd.get("email") ?? "").trim().toLowerCase()]);
  return booking ? { booking } : { error: "We couldn't find a booking with that reference and email address." };
}
