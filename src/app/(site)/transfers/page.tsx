import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { plural, transferTypes } from "@/lib/booking";
import { photos } from "@/lib/photos";
import { getVehicles } from "@/lib/server/catalog";
import { PageHero } from "@/components/page/PageHero";
import { BookingSearch } from "@/components/booking/BookingSearch";
import { Steps, enquirySteps } from "@/components/page/Steps";

export const metadata: Metadata = { title: "Airport Transfers", description: "Airport pickup, drop-off, private and group transfers at airports across Ghana." };
export const dynamic = "force-dynamic";

export default async function TransfersPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const { type, vehicle } = await searchParams;
  const vehicles = await getVehicles();
  const prefill = { ...(type && type in transferTypes && { type }), ...(vehicles.some((v) => String(v.id) === vehicle) && { vehicle: vehicle! }) };
  return (
    <>
      <PageHero symbol="nkyinkyim" title="Airport transfers" text="A driver who knows your flight time, at any domestic airport in Ghana." photo={photos.kumasiAirport} crumbs={[{ label: "Airport transfers" }]}
        overlap={<div id="request" className="scroll-mt-28"><BookingSearch key={`${type}-${vehicle}`} only initialTab="transfers" prefill={prefill} /></div>} />
      <section aria-labelledby="types" className="bg-ivory section">
        <div className="container-st grid gap-4 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <h2 id="types" className="h-section text-midnight">What would you like us to arrange?</h2>
          <ul className="grid sm:grid-cols-2 sm:gap-x-10">
            {Object.entries(transferTypes).map(([k, t]) => (
              <li key={k} data-motion="rise" className="border-t border-midnight/15"><Link href={`/transfers?type=${k}#request`} className="group block py-3 sm:py-5"><span className="font-bold sm:text-lg text-midnight group-hover:underline">{t.label}</span><span className="mt-0.5 block text-[0.95rem] text-graphite/80 sm:mt-1 sm:text-base">{t.text}</span></Link></li>
            ))}
          </ul>
        </div>
      </section>
      <section aria-labelledby="vehicles" className="bg-white section">
        <div className="container-st">
          <h2 id="vehicles" className="h-section text-midnight">Vehicle categories</h2>
          <p className="mt-2 max-w-2xl text-[0.95rem] text-graphite/80 sm:mt-4 sm:text-base">Photos show a typical model in each category. The exact vehicle is confirmed with your booking.</p>
          <ul className="swipe mt-5 lg:mt-10 lg:grid lg:grid-cols-6 lg:gap-5">
            {vehicles.map((v, i) => (
              <li key={v.id} data-motion="rise" className={`flex flex-col overflow-hidden rounded-[1.1rem] ring-1 ring-mist ${i < 2 ? "lg:col-span-3" : "lg:col-span-2"}`}>
                <div className={`relative bg-mist aspect-[16/10] ${i < 2 ? "lg:aspect-[2/1]" : ""}`}>{v.image_src && <Image src={v.image_src} alt={v.image_alt ?? v.name} fill sizes="(min-width:1024px) 50vw, 21rem" className="object-cover" />}</div>
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <h3 className="font-display text-2xl text-midnight">{v.name}</h3>
                  <p className="mt-1.5 text-graphite/80">{v.description}</p>
                  <p className="mt-3 text-sm font-semibold text-midnight">Up to {plural(v.capacity, "passenger")} and {plural(v.luggage, "bag")}</p>
                  <p className="mt-1 text-sm text-graphite/80">Rate on request</p>
                  <Link href={`/transfers?vehicle=${v.id}#request`} className="mt-auto inline-flex min-h-11 items-center self-start pt-2 font-bold text-midnight underline underline-offset-4">Request this vehicle</Link>
                </div>
              </li>
            ))}
          </ul>
          <h2 className="mt-8 h-sub lg:mt-16 text-midnight">Rates</h2>
          <p className="mt-3 max-w-xl text-graphite/80">Rates are on request, because they depend on the route, time and vehicle. Send a request and we&apos;ll reply with a quotation.</p>
        </div>
      </section>
      <Steps title="How a transfer works" steps={enquirySteps("transfer")} />
    </>
  );
}
