import Link from "next/link";
import { Plane } from "lucide-react";
import type { Airport, Route } from "@/lib/server/catalog";

export const flightStatus: Record<Airport["service_status"], { label: string; cls: string }> = {
  scheduled: { label: "Scheduled flights", cls: "bg-emerald-100 text-emerald-900" },
  confirm: { label: "Confirm with us", cls: "bg-gold/30 text-midnight" },
  unavailable: { label: "Unavailable", cls: "bg-mist text-graphite" },
};

export function FlightStatus({ value }: { value: Airport["service_status"] }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${flightStatus[value].cls}`}>{flightStatus[value].label}</span>;
}

export function RouteList({ routes }: { routes: Route[] }) {
  return (
    <ul className="divide-y divide-midnight/10 border-y border-midnight/10">
      {routes.map((r) => {
        const inner = (
          <>
            <span className="min-w-0">
              <span className="flex flex-wrap items-center gap-x-3 font-display text-2xl text-midnight sm:text-3xl">
                {r.from_city} <Plane className="size-5 text-gold route-hop" strokeWidth={1.7} aria-label="to and from" /> {r.to_city}
              </span>
              <span className="mt-1 block text-sm text-graphite/75">{[r.from_code, r.to_code].filter(Boolean).join(" ↔ ")}{r.airlines && ` · ${r.airlines}`}{r.note && ` · ${r.note}`}</span>
            </span>
            <FlightStatus value={r.service_status} />
          </>
        );
        const cls = "group flex flex-wrap items-center justify-between gap-3 py-5";
        return <li key={r.id} data-motion="rise">{r.service_status === "unavailable" ? <div className={cls}>{inner}</div> : <Link href={`/flights?from=${r.from_airport}&to=${r.to_airport}#search`} className={cls}>{inner}</Link>}</li>;
      })}
    </ul>
  );
}
