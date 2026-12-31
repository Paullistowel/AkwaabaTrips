"use server";

import { findTracked, type Tracked } from "./bookings";
import { clientIp, rateLimited } from "./rate-limit";

export type TrackState = { error?: string; booking?: Tracked };

/** Public status lookup. Needs both the reference and the matching email. */
export async function trackBooking(_: TrackState, fd: FormData): Promise<TrackState> {
  if (rateLimited(`track:${await clientIp()}`, 15)) return { error: "Too many attempts. Please try again in a few minutes." };
  const booking = await findTracked(String(fd.get("reference") ?? ""), String(fd.get("email") ?? ""));
  return booking ? { booking } : { error: "We couldn't find a booking with that reference and email address." };
}
