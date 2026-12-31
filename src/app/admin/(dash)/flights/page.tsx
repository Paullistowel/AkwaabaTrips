import { PhotoInput } from "@/components/admin/PhotoInput";
import Image from "next/image";
import { requireUser } from "@/lib/server/auth";
import { routeAction, saveAirportAction, settingsAction } from "@/lib/server/admin-actions";
import { flightEnquiriesOpen, getAirports, getRoutes } from "@/lib/server/catalog";
import { ActionForm, Submit, input, label } from "@/components/admin/ui";
import { Panel, Title } from "@/components/admin/parts";

const StatusSelect = ({ value }: { value?: string }) => <select name="service_status" defaultValue={value ?? "confirm"} className={input}><option value="scheduled">Scheduled flights (verified)</option><option value="confirm">Confirm with us</option><option value="unavailable">Unavailable</option></select>;

export default async function AdminFlightsPage() {
  await requireUser("admin");
  const [airports, routes, open] = await Promise.all([getAirports(), getRoutes(), flightEnquiriesOpen()]);
  return (
    <>
      <Title>Flights</Title>
      <Panel title={`Flight enquiries are ${open ? "open" : "paused"}`} note="International flights are always unavailable on the website.">
        <ActionForm action={settingsAction}><Submit tone="quiet" name="do" value={open ? "flights-off" : "flights-on"}>{open ? "Pause all flight enquiries" : "Reopen flight enquiries"}</Submit></ActionForm>
      </Panel>
      <Panel title="Domestic routes" note="Each route covers both directions. Mark it as scheduled only after checking the airline's current timetable." className="mt-5">
        <ul className="divide-y divide-mist">{routes.map((r) => (
          <li key={r.id} className="py-4 first:pt-0"><ActionForm action={routeAction} className="grid items-end gap-3 md:grid-cols-[9rem_1fr_1.2fr_1.2fr_auto_auto]"><input type="hidden" name="route" value={r.id} />
            <p className="self-center font-bold">{r.from_city} ↔ {r.to_city}</p><label className={label}>Status<StatusSelect value={r.service_status} /></label><label className={label}>Airlines<input name="airlines" defaultValue={r.airlines} className={input} /></label><label className={label}>Note<input name="note" defaultValue={r.note} className={input} /></label>
            <label className="flex min-h-10 items-center gap-2 text-sm font-semibold"><input type="checkbox" name="popular" defaultChecked={r.popular} className="size-4 accent-midnight" />Popular</label><div className="flex gap-2"><Submit tone="quiet">Save</Submit><Submit tone="danger" name="do" value="delete" confirm="Remove this route?">Remove</Submit></div></ActionForm></li>
        ))}
          <li className="pt-4"><ActionForm action={routeAction} reset className="grid items-end gap-3 md:grid-cols-[1fr_1fr_1.2fr_1fr_1fr_auto]">
            {(["from", "to"] as const).map((n) => <label key={n} className={label}>{n === "from" ? "New route from" : "To"}<select name={n} className={input}>{airports.map((a) => <option key={a.slug} value={a.slug}>{a.city}</option>)}</select></label>)}
            <label className={label}>Status<StatusSelect /></label><label className={label}>Airlines<input name="airlines" className={input} /></label><label className={label}>Note<input name="note" className={input} /></label><Submit>Add route</Submit></ActionForm></li></ul>
      </Panel>
      <h2 className="mb-4 mt-8 text-lg font-bold">Airports</h2>
      <div className="grid gap-5 xl:grid-cols-2">{airports.map((a) => (
        <Panel key={a.slug} title={a.city}><ActionForm action={saveAirportAction} className="grid gap-4 sm:grid-cols-2"><input type="hidden" name="slug" value={a.slug} />
          {a.image_src && <span className="relative block aspect-[4/3] overflow-hidden rounded-md bg-mist"><Image src={a.image_src} alt={a.image_alt ?? ""} fill sizes="300px" className="object-cover" /></span>}
          <div className="grid content-start gap-3"><label className={label}>Airport name<input name="name" required defaultValue={a.name} className={input} /></label><label className={label}>Code<input name="code" maxLength={3} defaultValue={a.code ?? ""} className={input} /></label><label className={label}>Flight service<StatusSelect value={a.service_status} /></label></div>
          <label className={`${label} sm:col-span-2`}>Description<textarea name="description" rows={2} defaultValue={a.description} className={input} /></label><label className={`${label} sm:col-span-2`}>Service note<textarea name="status_note" rows={2} defaultValue={a.status_note} className={input} /></label>
          <label className={label}>Replace photo<PhotoInput name="photo" className={input} /></label><label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="enquiries" defaultChecked={a.enquiries_enabled} className="size-4 accent-midnight" />Accept enquiries</label>
          <div className="sm:col-span-2"><Submit>Save airport</Submit></div></ActionForm></Panel>
      ))}</div>
    </>
  );
}
