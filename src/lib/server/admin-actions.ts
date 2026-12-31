"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import sharp from "sharp";
import { z } from "zod";
import { bookingStatuses } from "@/lib/booking";
import { collections, kindsFor } from "@/lib/content";
import { hashPassword, requireUser, signIn, signOut, startSession } from "./auth";
import { BookingError, setBookingStatus } from "./bookings";
import { query, tx } from "./db";
import { clientIp, rateLimited } from "./rate-limit";
import { loadSamples, removeSamples } from "./seed";

/* Every action re-checks the session: server actions are public endpoints. */

export type FormState = { error?: string; ok?: string };
const text = (max: number) => z.string().trim().max(max).default("");
const optNum = (max: number) => z.preprocess((v) => (v === "" || v == null ? null : v), z.coerce.number().min(0).max(max).nullable());
const optInt = (max: number) => z.preprocess((v) => (v === "" || v == null ? null : v), z.coerce.number().int().min(0).max(max).nullable());
const optPrice = z.preprocess((v) => (v === "" || v == null ? null : v), z.coerce.number().positive("Prices must be above zero").max(10_000_000).nullable());
const id = z.coerce.number().int().positive();
const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose both dates");
const status = z.enum(["scheduled", "confirm", "unavailable"]);
const entries = (fd: FormData) => Object.fromEntries([...fd].filter(([, v]) => typeof v === "string"));

/** Runs an admin form action, turning expected problems into a message on the form. */
async function attempt(fn: () => Promise<string>): Promise<FormState> {
  try {
    const ok = await fn();
    revalidatePath("/", "layout");
    return { ok };
  } catch (e) {
    if (e instanceof z.ZodError) return { error: e.issues.map((i) => `${i.path.join(" ")}: ${i.message}`.replace(/^: /, "")).join(". ") };
    if (e instanceof BookingError) return { error: e.message };
    const code = (e as { code?: string }).code;
    if (code === "23505") return { error: "That already exists. Use a different name, email or web address." };
    if (code === "23503") return { error: "This is still used by existing bookings or listings, so it can't be removed. Archive or deactivate it instead." };
    if (code === "23514") return { error: "One of the values is out of range. Check the numbers and dates." };
    throw e;
  }
}

/* ------------------------------- Session ------------------------------- */

const password = z.string().min(10, "Use at least 10 characters").max(200);

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  if (rateLimited(`login:${await clientIp()}`, 10)) return { error: "Too many attempts. Wait ten minutes and try again." };
  if (!(await signIn(String(fd.get("email") ?? ""), String(fd.get("password") ?? "").slice(0, 200)))) return { error: "That email and password don't match an active account." };
  redirect("/admin");
}

/** Creates the first administrator. Closed as soon as any account exists. */
export async function setupAction(_: FormState, fd: FormData): Promise<FormState> {
  if (rateLimited(`setup:${await clientIp()}`, 10)) return { error: "Too many attempts. Wait ten minutes and try again." };
  const key = process.env.ADMIN_SETUP_KEY;
  if (process.env.NODE_ENV === "production" && (!key || fd.get("key") !== key)) return { error: "The setup key is wrong or ADMIN_SETUP_KEY is not set on the server." };
  const parsed = z.object({ name: z.string().trim().min(2, "Enter your name").max(120), email: z.string().trim().toLowerCase().email("Enter a valid email"), password }).safeParse(entries(fd));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, email } = parsed.data;
  const hash = await hashPassword(parsed.data.password);
  const userId = await tx(async (q) => {
    await q("lock table users in exclusive mode");
    if ((await q("select 1 from users limit 1")).length) return null;
    return (await q<{ id: number }>("insert into users(name, email, password_hash, role) values ($1,$2,$3,'admin') returning id", [name, email, hash]))[0].id;
  });
  if (!userId) return { error: "An administrator already exists. Sign in instead." };
  await startSession(userId);
  redirect("/admin");
}

export async function logoutAction() {
  await signOut();
  redirect("/admin/login");
}

/* ------------------------------- Bookings ------------------------------- */

export async function updateStatusAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  return attempt(async () => {
    await setBookingStatus(id.parse(fd.get("id")), z.enum(bookingStatuses).parse(fd.get("status")), user.id, text(1000).parse(fd.get("note") ?? ""));
    return "Status updated.";
  });
}

export async function saveBookingAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  return attempt(async () => {
    const v = z.object({ id, amount: optNum(100_000_000), airline: text(80), flight_details: text(500), driver_name: text(120), driver_phone: text(40), vehicle_plate: text(40), vehicle_id: optInt(1e9) }).parse(entries(fd));
    await tx(async (q) => {
      const [b] = await q<{ service: string }>("update bookings set amount = $2, updated_at = now() where id = $1 returning service", [v.id, v.amount]);
      if (!b) throw new BookingError("Booking not found.");
      if (b.service === "flights") await q("update flight_enquiries set airline = $2, flight_details = $3 where booking_id = $1", [v.id, v.airline, v.flight_details]);
      if (b.service === "transfers") await q("update transfer_requests set driver_name = $2, driver_phone = $3, vehicle_plate = $4, vehicle_id = $5 where booking_id = $1", [v.id, v.driver_name, v.driver_phone, v.vehicle_plate, v.vehicle_id]);
      await q("insert into booking_events(booking_id, user_id, note) values ($1,$2,'Booking details updated')", [v.id, user.id]);
    });
    return "Saved.";
  });
}

export async function addNoteAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser();
  return attempt(async () => {
    await query("insert into booking_events(booking_id, user_id, note) values ($1,$2,$3)", [id.parse(fd.get("id")), user.id, z.string().trim().min(1, "Write a note first").max(1000).parse(fd.get("note"))]);
    return "Note added.";
  });
}

/* ------------------------------- Properties ------------------------------- */

const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);
/** Static pages under /apartments that a property must not shadow. */
const reserved = ["browse", "group-getaways"];

export async function savePropertyAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("admin");
  let created: number | null = null;
  const result = await attempt(async () => {
    const v = z.object({
      id: optInt(1e9), category: z.enum(["hotel", "apartment"]), kind: z.string(), name: z.string().trim().min(3, "Enter a name").max(120), region: z.string().min(1, "Choose a region"), destination: text(60), area: text(80), address: text(200),
      description: z.string().trim().min(10, "Write a short description").max(4000), hotel_class: text(30), price: optPrice, max_guests: optInt(500), bedrooms: optInt(100), bathrooms: optInt(100), distance: optNum(999),
      check_in: text(60), check_out: text(60), house_rules: text(2000), security_info: text(300), restaurant_info: text(300), pool_info: text(300), source_note: text(500),
      availability: z.enum(["available", "on_request", "unavailable"]), listing: z.enum(["draft", "pending", "approved", "archived"]),
    }).parse(entries(fd));
    if (!(kindsFor[v.category] as readonly string[]).includes(v.kind)) throw new BookingError("Choose a type that matches the category.");
    const cols = fd.getAll("collections").map(String).filter((c) => collections.some((x) => x.slug === c));
    const amenities = fd.getAll("amenities").map(String);
    const vals = [v.kind, v.name, v.region, v.destination || null, v.area, v.address, v.description, v.hotel_class, v.price, v.max_guests || null, v.bedrooms, v.bathrooms, v.distance, v.check_in, v.check_out, v.house_rules, v.security_info, v.restaurant_info, v.pool_info, cols, v.availability, v.listing, v.source_note, fd.get("featured") === "on"];
    const names = "kind,name,region_slug,destination_slug,area,address,description,hotel_class,price_per_night,max_guests,bedrooms,bathrooms,distance_knust_km,check_in,check_out,house_rules,security_info,restaurant_info,pool_info,collections,availability_status,listing_status,source_note,featured".split(",");
    await tx(async (q) => {
      let pid = v.id;
      if (pid) {
        const r = await q(`update properties set ${names.map((n, i) => `${n} = $${i + 2}`).join(", ")}, updated_at = now() where id = $1 returning id`, [pid, ...vals]);
        if (!r.length) throw new BookingError("Listing not found.");
      } else {
        const base = slugify(v.name) || "stay";
        const taken = new Set((await q<{ slug: string }>("select slug from properties where slug like $1", [`${base}%`])).map((r) => r.slug).concat(reserved));
        let slug = base;
        for (let i = 2; taken.has(slug); i++) slug = `${base}-${i}`;
        const [r] = await q<{ id: number }>(`insert into properties(slug, category, ${names.join(",")}) values ($1,$2,${names.map((_, i) => `$${i + 3}`).join(",")}) returning id`, [slug, v.category, ...vals]);
        pid = created = r.id;
      }
      await q("delete from property_amenities where property_id = $1", [pid]);
      await q("insert into property_amenities select $1, slug from amenities where slug = any($2)", [pid, amenities]);
    });
    return "Listing saved.";
  });
  if (created) redirect(`/admin/properties/${created}?created=1`);
  return result;
}

export async function setListingStatusAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("admin");
  return attempt(async () => {
    const s = z.enum(["pending", "approved", "archived"]).parse(fd.get("listing"));
    await query("update properties set listing_status = $2, updated_at = now() where id = $1", [id.parse(fd.get("id")), s]);
    return s === "approved" ? "Approved and live." : "Updated.";
  });
}

export async function deletePropertyAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("admin");
  let category = "";
  const result = await attempt(async () => {
    const pid = id.parse(fd.get("id"));
    if ((await query("select 1 from stay_reservations where property_id = $1 limit 1", [pid])).length) throw new BookingError("This listing has reservations. Archive it instead so the history is kept.");
    const [p] = await query<{ category: string }>("delete from properties where id = $1 returning category", [pid]);
    category = p?.category ?? "hotel";
    return "Deleted.";
  });
  if (category) redirect(`/admin/properties?category=${category}`);
  return result;
}

const MAX_UPLOAD = 12 * 1024 * 1024;
/** Decodes, strips metadata from and re-encodes an uploaded image, then stores it. */
async function storeImage(file: File): Promise<string> {
  if (file.size > MAX_UPLOAD) throw new BookingError(`${file.name} is larger than 12 MB.`);
  let out;
  try {
    out = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 80_000_000 }).rotate().resize({ width: 1920, height: 1920, fit: "inside", withoutEnlargement: true }).webp({ quality: 80 }).toBuffer({ resolveWithObject: true });
  } catch {
    throw new BookingError(`${file.name} could not be read as a photo. Use JPG, PNG or WebP.`);
  }
  const key = randomBytes(12).toString("hex");
  await query("insert into media(id, bytes, width, height) values ($1,$2,$3,$4)", [key, out.data, out.info.width, out.info.height]);
  return `/media/${key}`;
}
const files = (fd: FormData, name: string) => fd.getAll(name).filter((f): f is File => f instanceof File && f.size > 0);

export async function uploadPhotosAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("admin");
  return attempt(async () => {
    const pid = id.parse(fd.get("id"));
    const list = files(fd, "photos");
    if (!list.length) throw new BookingError("Choose one or more photos.");
    if (list.length > 10) throw new BookingError("Upload up to 10 photos at a time.");
    const [p] = await query<{ name: string }>("select name from properties where id = $1", [pid]);
    if (!p) throw new BookingError("Listing not found.");
    const alt = text(200).parse(fd.get("alt") ?? "") || p.name;
    const credit = text(120).parse(fd.get("credit") ?? "");
    for (const f of list) await query("insert into property_photos(property_id, src, alt, credit, sort) values ($1,$2,$3,$4,(select coalesce(max(sort),-1)+1 from property_photos where property_id = $1))", [pid, await storeImage(f), alt, credit]);
    return `${list.length} photo${list.length > 1 ? "s" : ""} added.`;
  });
}

export async function photoAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("admin");
  return attempt(async () => {
    const photo = id.parse(fd.get("photo"));
    if (fd.get("do") === "cover") {
      await query("update property_photos set sort = (select min(p2.sort) - 1 from property_photos p2 where p2.property_id = property_photos.property_id) where id = $1", [photo]);
      return "Cover photo changed.";
    }
    const [row] = await query<{ src: string }>("delete from property_photos where id = $1 returning src", [photo]);
    if (row?.src.startsWith("/media/")) await query("delete from media where id = $1", [row.src.slice(7)]);
    return "Photo removed.";
  });
}

export async function roomAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("admin");
  return attempt(async () => {
    if (fd.get("do") === "delete") {
      await query("delete from hotel_rooms where id = $1", [id.parse(fd.get("room"))]);
      return "Room type removed.";
    }
    const v = z.object({ id, room: optInt(1e9), name: z.string().trim().min(2, "Enter a room name").max(80), description: text(300), price: optPrice, max_guests: z.coerce.number().int().min(1).max(50) }).parse(entries(fd));
    if (v.room) await query("update hotel_rooms set name=$3, description=$4, price_per_night=$5, max_guests=$6 where id=$1 and property_id=$2", [v.room, v.id, v.name, v.description, v.price, v.max_guests]);
    else await query("insert into hotel_rooms(property_id,name,description,price_per_night,max_guests) values ($1,$2,$3,$4,$5)", [v.id, v.name, v.description, v.price, v.max_guests]);
    return "Room type saved.";
  });
}

export async function blockAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("admin");
  return attempt(async () => {
    if (fd.get("do") === "delete") {
      await query("delete from availability_blocks where id = $1 and booking_id is null", [id.parse(fd.get("block"))]);
      return "Dates reopened.";
    }
    const v = z.object({ id, start: date, end: date, reason: text(120) }).parse(entries(fd));
    if (v.end <= v.start) throw new BookingError("The end date must be after the start date.");
    await query("insert into availability_blocks(property_id,start_date,end_date,reason) values ($1,$2,$3,$4)", [v.id, v.start, v.end, v.reason]);
    return "Dates blocked.";
  });
}

/* ------------------------------- Flights ------------------------------- */

export async function saveAirportAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("admin");
  return attempt(async () => {
    const v = z.object({ slug: z.string(), name: z.string().trim().min(3).max(120), code: z.string().trim().toUpperCase().regex(/^([A-Z]{3})?$/, "Use a three-letter code or leave it empty"), description: text(600), status_note: text(300), service_status: status }).parse(entries(fd));
    const [photo] = files(fd, "photo");
    const src = photo ? await storeImage(photo) : null;
    await query("update airports set name=$2, code=$3, description=$4, status_note=$5, service_status=$6, enquiries_enabled=$7, image_src=coalesce($8,image_src), image_alt=case when $8::text is null then image_alt else $2 end where slug=$1",
      [v.slug, v.name, v.code || null, v.description, v.status_note, v.service_status, fd.get("enquiries") === "on", src]);
    return "Airport saved.";
  });
}

export async function routeAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("admin");
  return attempt(async () => {
    if (fd.get("do") === "delete") {
      await query("delete from flight_routes where id = $1", [id.parse(fd.get("route"))]);
      return "Route removed.";
    }
    const v = z.object({ route: optInt(1e9), from: z.string().default(""), to: z.string().default(""), service_status: status, airlines: text(200), note: text(200) }).parse(entries(fd));
    const popular = fd.get("popular") === "on";
    if (v.route) await query("update flight_routes set service_status=$2, airlines=$3, note=$4, popular=$5 where id=$1", [v.route, v.service_status, v.airlines, v.note, popular]);
    else {
      if (!v.from || !v.to || v.from === v.to) throw new BookingError("Choose two different airports.");
      if ((await query("select 1 from flight_routes where from_airport = $2 and to_airport = $1", [v.from, v.to])).length) throw new BookingError("That route is already listed. Each route covers both directions.");
      await query("insert into flight_routes(from_airport,to_airport,service_status,airlines,note,popular,sort) values ($1,$2,$3,$4,$5,$6,99)", [v.from, v.to, v.service_status, v.airlines, v.note, popular]);
    }
    return "Route saved.";
  });
}

export async function saveDestinationAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("admin");
  return attempt(async () => {
    const v = z.object({ slug: text(80), name: z.string().trim().min(2, "Enter a name").max(80), region: z.string().min(1, "Choose a region"), descriptor: text(120), intro: z.string().trim().min(10, "Write a short introduction").max(2000), highlights: text(1000) }).parse(entries(fd));
    const highlights = v.highlights.split("\n").map((h) => h.trim()).filter(Boolean);
    const [photo] = files(fd, "photo");
    if (!v.slug && !photo) throw new BookingError("Add a photo of the destination.");
    const slug = v.slug || slugify(v.name);
    const src = photo ? await storeImage(photo) : null;
    const vals = [slug, v.name, v.region, v.descriptor, v.intro, highlights, fd.get("featured") === "on", src];
    if (v.slug) await query("update destinations set name=$2, region_slug=$3, descriptor=$4, intro=$5, highlights=$6, featured=$7, image_src=coalesce($8,image_src), image_alt=case when $8::text is null then image_alt else $2 end where slug=$1", vals);
    else await query("insert into destinations(slug,name,region_slug,descriptor,intro,highlights,featured,image_src,image_alt,sort) values ($1,$2,$3,$4,$5,$6,$7,$8,$2,99)", vals);
    return "Destination saved.";
  });
}

/* ------------------------------- Transfers ------------------------------- */

export async function saveVehicleAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("admin");
  return attempt(async () => {
    const v = z.object({ vehicle: optInt(1e9), name: z.string().trim().min(2, "Enter a name").max(80), description: text(300), capacity: z.coerce.number().int().min(1).max(100), luggage: z.coerce.number().int().min(0).max(200) }).parse(entries(fd));
    const [photo] = files(fd, "photo");
    const src = photo ? await storeImage(photo) : null;
    const active = fd.get("active") === "on";
    if (v.vehicle) await query("update vehicles set name=$2, description=$3, capacity=$4, luggage=$5, active=$6, image_src=coalesce($7,image_src), image_alt=case when $7::text is null then image_alt else $2 end where id=$1", [v.vehicle, v.name, v.description, v.capacity, v.luggage, active, src]);
    else await query("insert into vehicles(name,description,capacity,luggage,active,image_src,image_alt,sort) values ($1,$2,$3,$4,$5,$6,$1,99)", [v.name, v.description, v.capacity, v.luggage, active, src]);
    return "Vehicle saved.";
  });
}

export async function rateAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("admin");
  return attempt(async () => {
    if (fd.get("do") === "delete") {
      await query("delete from transfer_rates where id = $1", [id.parse(fd.get("rate"))]);
      return "Price removed.";
    }
    const v = z.object({ vehicle: id, airport: z.string().min(1), area: z.string().trim().min(2, "Enter an area").max(80), price: z.coerce.number().positive("Enter a price").max(1_000_000) }).parse(entries(fd));
    await query("insert into transfer_rates(vehicle_id,airport_slug,area,price) values ($1,$2,$3,$4) on conflict (vehicle_id,airport_slug,area) do update set price = excluded.price, active = true", [v.vehicle, v.airport, v.area, v.price]);
    return "Price saved.";
  });
}

/* ------------------------------- Reviews, team, settings ------------------------------- */

export async function reviewAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("admin");
  return attempt(async () => {
    const act = fd.get("do");
    if (act === "delete") return await query("delete from reviews where id = $1", [id.parse(fd.get("review"))]), "Review removed.";
    if (act === "toggle") return await query("update reviews set verified = not verified where id = $1", [id.parse(fd.get("review"))]), "Review updated.";
    const v = z.object({ property: optInt(1e9), author: z.string().trim().min(2, "Enter the customer's name").max(80), rating: z.coerce.number().int().min(1).max(5), body: z.string().trim().min(3, "Enter the review").max(2000), source: text(120) }).parse(entries(fd));
    await query("insert into reviews(property_id,author,rating,body,source,verified) values ($1,$2,$3,$4,$5,$6)", [v.property, v.author, v.rating, v.body, v.source, fd.get("verified") === "on"]);
    return "Review added.";
  });
}

export async function teamAction(_: FormState, fd: FormData): Promise<FormState> {
  const me = await requireUser("admin");
  return attempt(async () => {
    if (fd.get("do") === "toggle") {
      const uid = id.parse(fd.get("user"));
      if (uid === me.id) throw new BookingError("You can't deactivate your own account.");
      await query("update users set active = not active where id = $1", [uid]);
      await query("delete from sessions where user_id = $1", [uid]);
      return "Account updated.";
    }
    const v = z.object({ name: z.string().trim().min(2, "Enter a name").max(120), email: z.string().trim().toLowerCase().email("Enter a valid email"), password, role: z.enum(["admin", "staff"]) }).parse(entries(fd));
    await query("insert into users(name,email,password_hash,role) values ($1,$2,$3,$4)", [v.name, v.email, await hashPassword(v.password), v.role]);
    return `${v.name} can now sign in.`;
  });
}

export async function settingsAction(_: FormState, fd: FormData): Promise<FormState> {
  await requireUser("admin");
  return attempt(async () => {
    switch (fd.get("do")) {
      case "flights-on":
      case "flights-off":
        await query("insert into settings values ('flight_enquiries',$1) on conflict (key) do update set value = excluded.value", [fd.get("do") === "flights-on" ? "on" : "off"]);
        return "Flight enquiries updated.";
      case "assistant-on":
      case "assistant-off":
        await query("insert into settings values ('assistant',$1) on conflict (key) do update set value = excluded.value", [fd.get("do") === "assistant-on" ? "on" : "off"]);
        return "Assistant updated.";
      case "samples-load":
        await tx(loadSamples);
        return "Sample apartments added.";
      case "samples-remove":
        await tx(removeSamples);
        return "Sample apartments removed.";
      default:
        throw new BookingError("Unknown setting.");
    }
  });
}

