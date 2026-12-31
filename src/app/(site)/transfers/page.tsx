import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { money, plural, transferTypes } from "@/lib/booking";
import { photos } from "@/lib/photos";
import { getVehicles } from "@/lib/server/catalog";
import { query } from "@/lib/server/db";
import { PageHero } from "@/components/page/PageHero";
import { BookingSearch } from "@/components/booking/BookingSearch";
import { Steps, enquirySteps } from "@/components/page/Steps";

export const metadata: Metadata = { title: "Airport Transfers", description: "Airport pickup, drop-off, private and group transfers at airports across Ghana." };
export const dynamic = "force-dynamic";

export default async function TransfersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { type, vehicle } = await searchParams;
  const [vehicles, rates] = await Promise.all([
    getVehicles(),
    query<{ id: number; vehicle: string; airport: string; area: string; price: number }>(
      "select tr.id, v.name as vehicle, a.name as airport, tr.area, tr.price from transfer_rates tr join vehicles v on v.id = tr.vehicle_id join airports a on a.slug = tr.airport_slug where tr.active and v.active order by a.sort, tr.area, tr.price"),
  ]);
  const prefill = { ...(type && type in transferTypes && { type }), ...(vehicles.some((v) => String(v.id) === vehicle) && { vehicle: vehicle! }) };
  return (
    <>
      <PageHero title="Airport transfers" text="A driver who knows your flight time, at any domestic airport in Ghana." photo={photos.kumasiAirport} crumbs={[{ label: "Airport transfers" }]}
        overlap={<div id="request" className="scroll-mt-28"><BookingSearch key={`${type}-${vehicle}`} only initialTab="transfers" prefill={prefill} /></div>} />
      <section aria-labelledby="types" className="bg-ivory py-20 lg:py-24">
        <div className="container-st grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <h2 id="types" className="font-display text-4xl leading-tight text-midnight sm:text-5xl">What would you like us to arrange?</h2>
          <ul className="grid sm:grid-cols-2 sm:gap-x-10">
            {Object.entries(transferTypes).map(([k, t]) => (
              <li key={k} data-motion="rise" className="border-t border-midnight/15"><Link href={`/transfers?type=${k}#request`} className="group block py-5"><span className="text-lg font-bold text-midnight group-hover:underline">{t.label}</span><span className="mt-1 block text-graphite/80">{t.text}</span></Link></li>
            ))}
          </ul>
        </div>
      </section>
      <section aria-labelledby="vehicles" className="bg-white py-20 lg:py-24">
        <div className="container-st">
          <h2 id="vehicles" className="font-display text-4xl text-midnight sm:text-5xl">Vehicle categories</h2>
          <p className="mt-4 max-w-2xl text-graphite/80">Photos show a typical model in each category. The exact vehicle is confirmed with your booking.</p>
          <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-6">
            {vehicles.map((v, i) => (
              <li key={v.id} data-motion="rise" className={`flex flex-col overflow-hidden rounded-[1.1rem] ring-1 ring-mist ${i < 2 ? "lg:col-span-3" : "lg:col-span-2"}`}>
                <div className={`relative bg-mist ${i < 2 ? "aspect-[2/1]" : "aspect-[16/10]"}`}>{v.image_src && <Image src={v.image_src} alt={v.image_alt ?? v.name} fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />}</div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-2xl text-midnight">{v.name}</h3>
                  <p className="mt-1.5 text-graphite/80">{v.description}</p>
                  <p className="mt-3 text-sm font-semibold text-midnight">Up to {plural(v.capacity, "passenger")} and {plural(v.luggage, "bag")}</p>
                  <Link href={`/transfers?vehicle=${v.id}#request`} className="mt-4 font-bold text-midnight underline underline-offset-4">Request this vehicle</Link>
                </div>
              </li>
            ))}
          </ul>
          <h2 className="mt-16 font-display text-3xl text-midnight">Prices</h2>
          {rates.length ? (
            <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[36rem] text-left"><thead><tr className="border-b border-midnight/20 text-sm">{["Airport", "Area", "Vehicle", "Price"].map((h) => <th key={h} className="py-3 pr-4 font-semibold">{h}</th>)}</tr></thead>
              <tbody>{rates.map((r) => <tr key={r.id} className="border-b border-mist"><td className="py-3 pr-4">{r.airport}</td><td className="py-3 pr-4">{r.area}</td><td className="py-3 pr-4">{r.vehicle}</td><td className="py-3 font-semibold">{money(r.price)}</td></tr>)}</tbody></table></div>
          ) : <p className="mt-3 max-w-xl text-graphite/80">Prices depend on the route, time and vehicle. Send a request and we&apos;ll reply with a quotation.</p>}
        </div>
      </section>
      <Steps title="How a transfer works" steps={enquirySteps("transfer")} />
    </>
  );
}
