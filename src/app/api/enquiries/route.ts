import { NextResponse, type NextRequest } from "next/server";
import { enquirySchema, fieldErrors } from "@/lib/booking";
import { BookingError, createBooking, newReference } from "@/lib/server/bookings";
import { clientIp, rateLimited } from "@/lib/server/rate-limit";

export async function POST(req: NextRequest) {
  if (rateLimited(`enquiry:${await clientIp()}`)) {
    return NextResponse.json({ error: "Too many requests in a short time. Please try again in a few minutes." }, { status: 429 });
  }

  let body: unknown;
  try {
    const raw = await req.text();
    if (raw.length > 20_000) return NextResponse.json({ error: "Your message is too long." }, { status: 413 });
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot filled: respond as if successful, but store nothing.
  if ((body as { company?: unknown } | null)?.company) return NextResponse.json({ reference: newReference() }, { status: 201 });

  const parsed = enquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please check the highlighted fields.", fields: fieldErrors(parsed.error) }, { status: 422 });
  }

  try {
    return NextResponse.json({ reference: await createBooking(parsed.data) }, { status: 201 });
  } catch (err) {
    if (err instanceof BookingError) return NextResponse.json({ error: err.message }, { status: 422 });
    console.error("Failed to store booking request", err);
    return NextResponse.json({ error: "We couldn't send your request just now. Please try again." }, { status: 500 });
  }
}
