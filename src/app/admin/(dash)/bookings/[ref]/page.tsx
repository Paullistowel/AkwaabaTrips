import Link from "next/link";
import { notFound } from "next/navigation";
import { bookingStatuses, fmtDate, money, plural, serviceLabels, statusLabels, transferTypes, type BookingService, type BookingStatus, type TransferType } from "@/lib/booking";
import { addNoteAction, saveBookingAction, updateStatusAction } from "@/lib/server/admin-actions";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { ActionForm, Submit, input, label } from "@/components/admin/ui";
import { Panel, Status } from "@/components/admin/parts";

type B = { id: number; reference: string; service: BookingService; contact_name: string; contact_phone: string; contact_preference: string; email: string; title: string; start_date: string | null; end_date: string | null; guests: number | null; estimate: number | null; amount: number | null; budget: string; message: string; status: BookingStatus; created_at: Date };

export default async function BookingPage({ params }: { params: Promise<{ ref: string }> }) {
  await requireUser();
  const [b] = await query<B>("select b.*, c.email from bookings b join customers c on c.id = b.customer_id where b.reference = $1", [(await params).ref]);
  if (!b) notFound();
  const [events, [flight], [stay], [transfer], vehicles] = await Promise.all([
    query<{ id: number; note: string; name: string | null; created_at: Date }>("select e.id, e.note, u.name, e.created_at from booking_events e left join users u on u.id = e.user_id where booking_id = $1 order by e.created_at desc, e.id desc", [b.id]),
    query<{ from_city: string; to_city: string; trip: string; adults: number; children: number; infants: number; preferred_airline: string; airline: string; flight_details: string }>("select fe.*, f.city as from_city, t.city as to_city from flight_enquiries fe join airports f on f.slug = fe.from_airport join airports t on t.slug = fe.to_airport where booking_id = $1", [b.id]),
    query<{ property_id: number | null; property: string | null; is_sample: boolean | null; room: string | null; destination: string; adults: number; children: number; rooms: number; stay_purpose: string }>("select s.*, p.name as property, p.is_sample, r.name as room from stay_reservations s left join properties p on p.id = s.property_id left join hotel_rooms r on r.id = s.room_id where booking_id = $1", [b.id]),
    query<{ transfer_type: TransferType; airport: string; pickup: string; dropoff: string; time: string; passengers: number; luggage: number; vehicle_id: number | null; driver_name: string; driver_phone: string; vehicle_plate: string }>("select t.*, a.name as airport from transfer_requests t join airports a on a.slug = t.airport_slug where booking_id = $1", [b.id]),
    query<{ id: number; name: string }>("select id, name from vehicles order by sort, id"),
  ]);
  const facts: [string, React.ReactNode][] = [
    ["Service", serviceLabels[b.service]], ["Request", b.title],
    ...(b.start_date ? [["Dates", `${fmtDate(b.start_date)}${b.end_date ? ` to ${fmtDate(b.end_date)}` : ""}`] as [string, string]] : []),
    ...(flight ? [["Route", `${flight.from_city} to ${flight.to_city}, ${flight.trip === "return" ? "round trip" : "one way"}`], ["Passengers", `${plural(flight.adults, "adult")}, ${plural(flight.children, "child", "children")}, ${plural(flight.infants, "infant")}`], ["Preferred airline", flight.preferred_airline || "No preference"]] as [string, string][] : []),
    ...(stay ? [["Property", stay.property_id ? <Link key="p" href={`/admin/properties/${stay.property_id}`} className="underline underline-offset-4">{stay.property}{stay.is_sample ? " (sample listing)" : ""}</Link> : `Find one in ${stay.destination || "Ghana"}`], ["Guests", `${plural(stay.adults, "adult")}, ${plural(stay.children, "child", "children")}`], ["Rooms or units", `${stay.rooms}${stay.room ? `, ${stay.room}` : ""}`], ...(stay.stay_purpose ? [["Type of stay", stay.stay_purpose]] : [])] as [string, React.ReactNode][] : []),
    ...(transfer ? [["Transfer", transferTypes[transfer.transfer_type]?.label ?? transfer.transfer_type], ["Airport", transfer.airport], ["Pickup", `${transfer.pickup} at ${transfer.time}`], ["Destination", transfer.dropoff], ["Party", `${plural(transfer.passengers, "passenger")}, ${plural(transfer.luggage, "bag")}`]] as [string, string][] : []),
    ["Estimate", b.estimate != null ? money(b.estimate) : "None, quote needed"], ...(b.budget ? [["Budget", b.budget] as [string, string]] : []),
  ];
  const digits = b.contact_phone.replace(/\D/g, "").replace(/^0(?=\d{9}$)/, "233");
  return (
    <>
      <p className="text-sm"><Link href="/admin/bookings" className="underline underline-offset-4">All bookings</Link></p>
      <div className="mb-6 mt-2 flex flex-wrap items-center gap-4"><h1 className="font-mono text-2xl font-bold">{b.reference}</h1><Status value={b.status} /></div>
      <div className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <div className="min-w-0 space-y-5">
          <Panel title="Request">
            <dl className="grid gap-x-8 sm:grid-cols-2">{facts.map(([k, v]) => <div key={k} className="border-b border-mist py-2.5"><dt className="text-sm text-graphite/80">{k}</dt><dd className="font-semibold">{v}</dd></div>)}</dl>
            {b.message && <><p className="mt-4 text-sm text-graphite/80">Customer&apos;s message</p><p className="mt-1 whitespace-pre-wrap break-words">{b.message}</p></>}
          </Panel>
          <Panel title="Quotation and arrangements">
            <ActionForm action={saveBookingAction} className="grid gap-4 sm:grid-cols-2">
              <input type="hidden" name="id" value={b.id} />
              <label className={label}>Agreed amount (GH₵)<input name="amount" type="number" step="0.01" min="0" defaultValue={b.amount ?? ""} className={input} /></label>
              {flight && <><label className={label}>Airline<input name="airline" defaultValue={flight.airline} className={input} /></label><label className={`${label} sm:col-span-2`}>Flight details confirmed with the airline<textarea name="flight_details" rows={3} defaultValue={flight.flight_details} className={input} /></label></>}
              {transfer && <>
                <label className={label}>Vehicle<select name="vehicle_id" defaultValue={transfer.vehicle_id ?? ""} className={input}><option value="">Not assigned</option>{vehicles.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></label>
                <label className={label}>Driver name<input name="driver_name" defaultValue={transfer.driver_name} className={input} /></label>
                <label className={label}>Driver phone<input name="driver_phone" defaultValue={transfer.driver_phone} className={input} /></label>
                <label className={label}>Number plate<input name="vehicle_plate" defaultValue={transfer.vehicle_plate} className={input} /></label>
              </>}
              <div className="sm:col-span-2"><Submit>Save details</Submit></div>
            </ActionForm>
          </Panel>
        </div>
        <div className="space-y-5">
          <Panel title="Status">
            <ActionForm action={updateStatusAction} className="grid gap-4">
              <input type="hidden" name="id" value={b.id} />
              <label className={label}>New status<select key={b.status} name="status" defaultValue={b.status} className={input}>{bookingStatuses.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}</select></label>
              <label className={label}>Note for the team (optional)<input name="note" maxLength={1000} className={input} /></label>
              {b.service === "apartments" && stay?.property_id && <p className="text-sm text-graphite/80">Confirming blocks these nights on the apartment&apos;s calendar. Moving it back or cancelling reopens them.</p>}
              <Submit>Update status</Submit>
            </ActionForm>
          </Panel>
          <Panel title="Customer">
            <p className="font-semibold">{b.contact_name}</p>
            <p className="mt-1 break-words"><a className="underline underline-offset-4" href={`mailto:${b.email}?subject=${encodeURIComponent(`Your booking request ${b.reference}`)}`}>{b.email}</a></p>
            <p className="mt-1"><a className="underline underline-offset-4" href={`tel:${b.contact_phone.replace(/[^\d+]/g, "")}`}>{b.contact_phone}</a></p>
            <p className="mt-3"><a className="font-semibold underline underline-offset-4" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${digits}?text=${encodeURIComponent(`Hello ${b.contact_name}, this is Akwaaba Trips about your request ${b.reference}.`)}`}>Message on WhatsApp</a></p>
            <p className="mt-3 text-sm text-graphite/80">Prefers {b.contact_preference === "phone" ? "a phone call" : b.contact_preference === "whatsapp" ? "WhatsApp" : "email"}</p>
          </Panel>
          <Panel title="History">
            <ActionForm action={addNoteAction} reset className="mb-4 flex flex-wrap items-end gap-2"><input type="hidden" name="id" value={b.id} /><label className={`${label} min-w-40 flex-1`}>Add a note<input name="note" required maxLength={1000} className={input} /></label><Submit tone="quiet">Add</Submit></ActionForm>
            <ol className="space-y-3">{events.map((e) => <li key={e.id} className="border-l-2 border-gold pl-3"><p className="break-words">{e.note}</p><p className="text-sm text-graphite/80">{e.name ?? "Website"}, {new Date(e.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" })}</p></li>)}</ol>
          </Panel>
        </div>
      </div>
    </>
  );
}
