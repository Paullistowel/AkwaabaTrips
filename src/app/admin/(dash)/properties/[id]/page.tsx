import { PhotoInput } from "@/components/admin/PhotoInput";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { fmtDate } from "@/lib/booking";
import { collections, kindsFor, knustAreas, propertyKinds } from "@/lib/content";
import { blockAction, deletePropertyAction, photoAction, roomAction, savePropertyAction, uploadPhotosAction } from "@/lib/server/admin-actions";
import { requireUser } from "@/lib/server/auth";
import { getAmenities, getDestinations, getRegions } from "@/lib/server/catalog";
import { query } from "@/lib/server/db";
import { ActionForm, Submit, input, label } from "@/components/admin/ui";
import { Panel, Title } from "@/components/admin/parts";

type P = Record<string, string | number | boolean | string[] | null> & { id: number; slug: string; category: "hotel" | "apartment"; name: string; collections: string[]; is_sample: boolean; listing_status: string };

export default async function PropertyEditPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ category?: string; created?: string }> }) {
  await requireUser("admin");
  const { id } = await params;
  const { category: wanted, created } = await searchParams;
  const isNew = id === "new";
  if (!isNew && !/^\d{1,9}$/.test(id)) notFound();
  const [p] = isNew ? [undefined] : await query<P>("select * from properties where id = $1", [id]);
  if (!isNew && !p) notFound();
  const category = p?.category ?? (wanted === "apartment" ? "apartment" : "hotel");
  const hotel = category === "hotel";
  const [regions, destinations, amenities, mine, photos, rooms, blocks] = await Promise.all([
    getRegions(), getDestinations(), getAmenities(),
    p ? query<{ amenity_slug: string }>("select amenity_slug from property_amenities where property_id = $1", [p.id]) : [],
    p ? query<{ id: number; src: string; alt: string }>("select id, src, alt from property_photos where property_id = $1 order by sort, id", [p.id]) : [],
    p ? query<{ id: number; name: string; description: string; price_per_night: number | null; max_guests: number }>("select * from hotel_rooms where property_id = $1 order by id", [p.id]) : [],
    p ? query<{ id: number; start_date: string; end_date: string; reason: string; reference: string | null }>("select a.*, b.reference from availability_blocks a left join bookings b on b.id = a.booking_id where property_id = $1 and a.end_date >= current_date order by start_date", [p.id]) : [],
  ]);
  const v = (k: string) => (p?.[k] ?? "") as string | number;
  const field = (name: string, title: string, key = name, extra: Record<string, unknown> = {}) => <label className={label}>{title}<input name={name} defaultValue={v(key)} className={input} {...extra} /></label>;
  const num = { type: "number", min: 0 };
  return (
    <>
      <p className="text-sm"><Link href={`/admin/properties?category=${category}`} className="underline underline-offset-4">All {hotel ? "hotels" : "apartments"}</Link></p>
      <div className="mt-2"><Title action={p?.listing_status === "approved" ? <Link href={`/${hotel ? "hotels" : "apartments"}/${p.slug}`} className="font-semibold underline underline-offset-4">View on website</Link> : undefined}>{p ? p.name : hotel ? "Add a hotel" : "Add an apartment"}</Title></div>
      {created && <p role="status" className="mb-5 rounded-md bg-emerald-50 px-4 py-3 text-emerald-900">Listing created. Now add photos{hotel ? " and room types" : ""}, then set it to live.</p>}
      <div className="grid items-start gap-5 xl:grid-cols-[1.5fr_1fr]">
        <Panel title="Details">
          <ActionForm action={savePropertyAction} className="grid gap-4 sm:grid-cols-2">
            {p && <input type="hidden" name="id" value={p.id} />}
            <input type="hidden" name="category" value={category} />
            {field("name", "Name", "name", { required: true })}
            <label className={label}>Type<select name="kind" defaultValue={v("kind")} className={input}>{kindsFor[category].map((k) => <option key={k} value={k}>{propertyKinds[k]}</option>)}</select></label>
            <label className={label}>Region<select name="region" required defaultValue={v("region_slug") || (hotel ? "" : "ashanti")} className={input}><option value="">Choose</option>{regions.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}</select></label>
            <label className={label}>City or destination<select name="destination" defaultValue={v("destination_slug") || (hotel ? "" : "kumasi")} className={input}><option value="">Other</option>{destinations.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}</select></label>
            {field("area", "Area", "area", { list: "areas" })}<datalist id="areas">{knustAreas.map((a) => <option key={a} value={a} />)}</datalist>
            {field("address", "Address")}
            <label className={`${label} sm:col-span-2`}>Description<textarea name="description" rows={4} required defaultValue={v("description")} className={input} /></label>
            {field("price", "Price per night (GH₵). Staff only: the website shows “Rate on request”", "price_per_night", { ...num, step: "0.01" })}
            {field("max_guests", "Maximum guests", "max_guests", { ...num, min: 1 })}
            {hotel ? <label className={label}>Hotel category<select name="hotel_class" defaultValue={v("hotel_class")} className={input}><option value="">Not rated</option>{["5-star", "4-star", "3-star", "Boutique", "Budget"].map((c) => <option key={c}>{c}</option>)}</select></label> : <>{field("bedrooms", "Bedrooms", "bedrooms", num)}{field("bathrooms", "Bathrooms", "bathrooms", num)}{field("distance", "Distance from KNUST in km, if measured", "distance_knust_km", { ...num, step: "0.1" })}</>}
            {field("check_in", "Check-in", "check_in", { placeholder: "From 14:00" })}{field("check_out", "Check-out", "check_out", { placeholder: "Until 11:00" })}
            {hotel && field("restaurant_info", "Restaurant")}{field("pool_info", "Swimming pool")}{field("security_info", "Security")}
            <label className={`${label} sm:col-span-2`}>House rules<textarea name="house_rules" rows={3} defaultValue={v("house_rules")} className={input} /></label>
            <fieldset className="sm:col-span-2"><legend className={label}>Amenities</legend><div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">{amenities.map((a) => <label key={a.slug} className="flex items-center gap-2 text-[0.95rem]"><input type="checkbox" name="amenities" value={a.slug} defaultChecked={mine.some((m) => m.amenity_slug === a.slug)} className="size-4 accent-midnight" />{a.label}</label>)}</div></fieldset>
            {!hotel && <fieldset className="sm:col-span-2"><legend className={label}>Collections</legend><div className="mt-2 grid gap-2 sm:grid-cols-2">{collections.map((c) => <label key={c.slug} className="flex items-center gap-2 text-[0.95rem]"><input type="checkbox" name="collections" value={c.slug} defaultChecked={p?.collections.includes(c.slug)} className="size-4 accent-midnight" />{c.title}</label>)}</div></fieldset>}
            <label className={label}>Availability<select name="availability" defaultValue={v("availability_status") || "on_request"} className={input}><option value="available">Available</option><option value="on_request">On request (awaiting confirmation)</option><option value="unavailable">Unavailable</option></select></label>
            <label className={label}>Listing status<select name="listing" defaultValue={v("listing_status") || "draft"} className={input}><option value="draft">Draft</option><option value="pending">Pending approval</option><option value="approved">Live</option><option value="archived">Archived</option></select></label>
            <label className={`${label} sm:col-span-2`}>Private note: where these details came from<input name="source_note" defaultValue={v("source_note")} className={input} /></label>
            <label className="flex items-center gap-2 text-[0.95rem] font-semibold"><input type="checkbox" name="featured" defaultChecked={!!p?.featured} className="size-4 accent-midnight" />Feature on the homepage</label>
            <div className="sm:col-span-2"><Submit>{p ? "Save changes" : "Create listing"}</Submit></div>
          </ActionForm>
        </Panel>
        {p && (
          <div className="space-y-5">
            <Panel title="Photos" note="Upload photographs of this property only. The first is the cover.">
              {photos.length > 0 && <ul className="mb-4 grid grid-cols-2 gap-3">{photos.map((ph, i) => (
                <li key={ph.id}><span className="relative block aspect-[4/3] overflow-hidden rounded-md bg-mist"><Image src={ph.src} alt={ph.alt} fill sizes="240px" className="object-cover" /></span>
                  <ActionForm action={photoAction} className="mt-2 flex flex-wrap gap-2"><input type="hidden" name="photo" value={ph.id} />{i > 0 && <Submit tone="quiet" name="do" value="cover">Make cover</Submit>}<Submit tone="danger" name="do" value="delete" confirm="Remove this photo?">Remove</Submit></ActionForm></li>
              ))}</ul>}
              <ActionForm action={uploadPhotosAction} reset className="grid gap-3"><input type="hidden" name="id" value={p.id} />
                <label className={label}>Photos, up to 10 at a time and 12 MB each<PhotoInput name="photos" multiple required className={input} /></label>
                <label className={label}>Description<input name="alt" placeholder="Living room" className={input} /></label><label className={label}>Photographer or source (optional)<input name="credit" className={input} /></label>
                <div><Submit>Upload</Submit></div></ActionForm>
            </Panel>
            {hotel && (
              <Panel title="Room types">
                <ul className="divide-y divide-mist">{[...rooms, null].map((r) => (
                  <li key={r?.id ?? "new"} className="py-4 first:pt-0"><ActionForm action={roomAction} reset={!r} className="grid grid-cols-2 gap-3"><input type="hidden" name="id" value={p.id} />{r && <input type="hidden" name="room" value={r.id} />}
                    <label className={`${label} col-span-2`}>{r ? "Room" : "New room type"}<input name="name" required defaultValue={r?.name} className={input} /></label>
                    <label className={label}>Price (GH₵)<input name="price" type="number" min="0" step="0.01" defaultValue={r?.price_per_night ?? ""} className={input} /></label><label className={label}>Guests<input name="max_guests" type="number" min="1" defaultValue={r?.max_guests ?? 2} className={input} /></label>
                    <label className={`${label} col-span-2`}>Description<input name="description" defaultValue={r?.description} className={input} /></label>
                    <div className="col-span-2 flex gap-2"><Submit tone={r ? "quiet" : "primary"}>{r ? "Save" : "Add room"}</Submit>{r && <Submit tone="danger" name="do" value="delete" confirm="Remove this room type?">Remove</Submit>}</div></ActionForm></li>
                ))}</ul>
              </Panel>
            )}
            <Panel title="Availability calendar" note="Blocked nights can't be requested. The end date is the day the property opens again.">
              {blocks.length > 0 && <ul className="mb-4 divide-y divide-mist">{blocks.map((b) => <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5"><span><strong>{fmtDate(b.start_date)}</strong> to <strong>{fmtDate(b.end_date)}</strong><span className="block text-sm text-graphite/80">{b.reference ? <Link href={`/admin/bookings/${b.reference}`} className="underline">Booking {b.reference}</Link> : b.reason || "Blocked"}</span></span>{!b.reference && <ActionForm action={blockAction}><input type="hidden" name="block" value={b.id} /><Submit tone="quiet" name="do" value="delete">Reopen</Submit></ActionForm>}</li>)}</ul>}
              <ActionForm action={blockAction} reset className="grid grid-cols-2 gap-3"><input type="hidden" name="id" value={p.id} /><label className={label}>From<input type="date" name="start" required className={input} /></label><label className={label}>Until<input type="date" name="end" required className={input} /></label><label className={`${label} col-span-2`}>Reason<input name="reason" className={input} /></label><div className="col-span-2"><Submit>Block dates</Submit></div></ActionForm>
            </Panel>
            <Panel title="Delete listing" note="Only possible when it has no reservations. Otherwise archive it."><ActionForm action={deletePropertyAction}><input type="hidden" name="id" value={p.id} /><Submit tone="danger" confirm={`Delete ${p.name} and its photos? This can't be undone.`}>Delete listing</Submit></ActionForm></Panel>
          </div>
        )}
      </div>
    </>
  );
}
