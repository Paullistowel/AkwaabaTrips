import type { Airport } from "@/lib/server/catalog";

const flightStatus: Record<Airport["service_status"], { label: string; cls: string }> = {
  scheduled: { label: "Scheduled flights", cls: "bg-emerald-100 text-emerald-900" },
  confirm: { label: "Confirm with us", cls: "bg-gold-warm text-midnight" },
  unavailable: { label: "Unavailable", cls: "bg-mist text-graphite" },
};

export function FlightStatus({ value }: { value: Airport["service_status"] }) {
  return <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${flightStatus[value].cls}`}>{flightStatus[value].label}</span>;
}
