import { PhotoInput } from "@/components/admin/PhotoInput";
import Image from "next/image";
import Link from "next/link";
import { money } from "@/lib/booking";
import { rateAction, saveVehicleAction } from "@/lib/server/admin-actions";
import { requireUser } from "@/lib/server/auth";
import { getAirports, type Vehicle } from "@/lib/server/catalog";
import { query } from "@/lib/server/db";
import { ActionForm, Submit, input, label } from "@/components/admin/ui";
import { Panel, Title, linkButton } from "@/components/admin/parts";

export default async function AdminTransfersPage() {
  await requireUser("admin");
  const [vehicles, airports, rates] = await Promise.all([
    query<Vehicle>("select * from vehicles order by sort, id"), getAirports(),
    query<{ id: number; vehicle: string; city: string; area: string; price: number }>("select t.id, v.name as vehicle, a.city, t.area, t.price from transfer_rates t join vehicles v on v.id = t.vehicle_id join airports a on a.slug = t.airport_slug order by a.sort, t.area, t.price"),
  ]);
  return (
    <>
      <Title action={<Link href="/admin/bookings?service=transfers" className={linkButton}>View transfer requests</Link>}>Airport transfers</Title>
      <Panel title="Prices" note="For staff only. Customers see “Rate on request”. When a request matches the vehicle, airport and area, the price appears on the booking as an estimate for you.">
        {rates.length > 0 && <ul className="mb-5 divide-y divide-mist">{rates.map((r) => <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5"><span>{r.city} airport ↔ <strong>{r.area}</strong>, {r.vehicle}</span><span className="flex items-center gap-4"><strong>{money(r.price)}</strong><ActionForm action={rateAction}><input type="hidden" name="rate" value={r.id} /><Submit tone="danger" name="do" value="delete">Remove</Submit></ActionForm></span></li>)}</ul>}
        <ActionForm action={rateAction} reset className="grid items-end gap-3 md:grid-cols-[1fr_1fr_1fr_9rem_auto]">
          <label className={label}>Airport<select name="airport" className={input}>{airports.map((a) => <option key={a.slug} value={a.slug}>{a.city}</option>)}</select></label><label className={label}>Area<input name="area" required placeholder="East Legon" className={input} /></label>
          <label className={label}>Vehicle<select name="vehicle" className={input}>{vehicles.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select></label><label className={label}>Price (GH₵)<input name="price" type="number" min="1" step="0.01" required className={input} /></label><Submit>Save price</Submit></ActionForm>
      </Panel>
      <h2 className="mb-4 mt-8 text-lg font-bold">Vehicle categories</h2>
      <div className="grid gap-5 xl:grid-cols-2">{[...vehicles, null].map((v) => (
        <Panel key={v?.id ?? "new"} title={v?.name ?? "Add a category"}><ActionForm action={saveVehicleAction} reset={!v} className="grid gap-3 sm:grid-cols-2">{v && <input type="hidden" name="vehicle" value={v.id} />}
          {v?.image_src && <span className="relative block aspect-[16/9] overflow-hidden rounded-md bg-mist sm:col-span-2"><Image src={v.image_src} alt={v.image_alt ?? ""} fill sizes="500px" className="object-cover" /></span>}
          <label className={`${label} sm:col-span-2`}>Name<input name="name" required defaultValue={v?.name} className={input} /></label><label className={`${label} sm:col-span-2`}>Description<input name="description" defaultValue={v?.description} className={input} /></label>
          <label className={label}>Passengers<input name="capacity" type="number" min="1" required defaultValue={v?.capacity ?? 4} className={input} /></label><label className={label}>Luggage items<input name="luggage" type="number" min="0" required defaultValue={v?.luggage ?? 2} className={input} /></label>
          <label className={label}>Photo<PhotoInput name="photo" className={input} /></label><label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" name="active" defaultChecked={v?.active ?? true} className="size-4 accent-midnight" />Offered to customers</label>
          <div className="sm:col-span-2"><Submit>{v ? "Save" : "Add category"}</Submit></div></ActionForm></Panel>
      ))}</div>
    </>
  );
}
