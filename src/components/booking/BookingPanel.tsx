"use client";

import { useId, useState, type FormEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeftRight, ArrowRight, BedDouble, Building2, CalendarDays, Car, Clock, MapPin, Plane, PlaneLanding, PlaneTakeoff, Users, type LucideIcon } from "lucide-react";
import { fieldErrors, plural, schemaFor, toQuery, today, towardsAirport, transferTypes, type Service } from "@/lib/booking";
import type { SearchOptions } from "@/lib/server/catalog";
import { CounterPopover, Field, Segmented, Select, inputClass } from "./fields";

const tabs: { id: Service; label: string; short?: string; icon: LucideIcon }[] = [
  { id: "flights", label: "Flights", icon: Plane },
  { id: "hotels", label: "Hotels", icon: BedDouble },
  { id: "apartments", label: "Apartments", icon: Building2 },
  { id: "transfers", label: "Airport transfers", short: "Transfers", icon: Car },
];

type Values = Record<string, string | number>;

const defaults: Record<Service, Values> = {
  flights: { service: "flights", trip: "return", from: "accra", to: "", depart: "", return: "", adults: 1, children: 0, infants: 0, airline: "" },
  hotels: { service: "hotels", destination: "", checkIn: "", checkOut: "", adults: 2, children: 0, rooms: 1 },
  apartments: { service: "apartments", destination: "kumasi", checkIn: "", checkOut: "", adults: 2, children: 0, rooms: 1 },
  transfers: { service: "transfers", type: "pickup", airport: "accra", place: "", date: "", time: "10:00", passengers: 2, luggage: 2, vehicle: "" },
};

/**
 * Search panel for all four services.
 * Flights and transfers continue to the request form; hotels and apartments open matching listings.
 */
export function BookingPanel({
  options,
  initialTab = "flights",
  prefill = {},
  tone = "floating",
  only = false,
}: {
  options: SearchOptions;
  initialTab?: Service;
  prefill?: Values;
  /** floating: elevated panel over imagery; flat: sits on an ivory section. */
  tone?: "floating" | "flat";
  /** Hide the service tabs on a service's own page. */
  only?: boolean;
}) {
  const router = useRouter();
  const uid = useId();
  const [tab, setTab] = useState<Service>(initialTab);
  const [values, setValues] = useState(() => {
    const known = Object.fromEntries(Object.entries(prefill).filter(([k, v]) => k in defaults[initialTab] && v !== undefined));
    return { ...defaults, [initialTab]: { ...defaults[initialTab], ...known } } as Record<Service, Values>;
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  /** On phones the optional field stays folded until it is asked for. */
  const [more, setMore] = useState(false);

  const v = values[tab];
  const update = (patch: Values) => {
    setValues((all) => ({ ...all, [tab]: { ...all[tab], ...patch } }));
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in patch))));
  };
  const set = (key: string, val: string | number) => update({ [key]: val });
  const fid = (k: string) => `${uid}-${tab}-${k}`;
  const airportName = (slug: string) => options.airports.find((a) => a.slug === slug)?.name ?? "";
  const toAirport = towardsAirport(String(v.type));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const { place, ...data } = v;
    if (tab === "flights" && data.trip === "oneway") data.return = "";
    if (tab === "transfers") {
      data.pickup = toAirport ? place : airportName(String(data.airport));
      data.dropoff = toAirport ? airportName(String(data.airport)) : place;
    }
    const parsed = schemaFor(tab).safeParse(data);
    if (!parsed.success) {
      const errs = fieldErrors(parsed.error);
      if (errs.pickup || errs.dropoff) errs.place = errs.pickup ?? errs.dropoff;
      setErrors(errs);
      document.getElementById(fid(Object.keys(errs)[0]))?.focus();
      return;
    }
    setSubmitting(true);
    if (tab === "hotels" || tab === "apartments") {
      const base = tab === "hotels" ? "/hotels" : "/apartments/browse";
      router.push(`${base}?${toQuery({ city: data.destination, checkIn: data.checkIn, checkOut: data.checkOut, guests: Number(data.adults) + Number(data.children) })}#results`);
      setTimeout(() => setSubmitting(false), 1500);
    } else {
      router.push(`/enquire?${toQuery(parsed.data)}`);
    }
  };

  const min = today();
  const flightAirports = options.airports.filter((a) => a.flights);
  const airportOptions = (list: SearchOptions["airports"]) =>
    list.map((a) => (
      <option key={a.slug} value={a.slug}>
        {a.city}{a.code ? ` (${a.code})` : ""}
      </option>
    ));

  return (
    <div className={`rounded-[1.4rem] bg-ivory p-2.5 sm:p-4 lg:p-5 ${tone === "floating" ? "shadow-[0_40px_80px_-40px_rgba(6,21,46,0.55)] ring-1 ring-white/40" : "ring-1 ring-mist"}`}>
      <div className={`mb-2.5 flex gap-2.5 sm:mb-4 sm:px-1 sm:pt-1 lg:flex-row lg:items-center lg:justify-between ${only ? "flex-wrap items-center justify-between" : "flex-col"}`}>
        {only ? (
          <p className="px-1.5 py-1 font-bold text-midnight sm:py-1.5 sm:text-lg">{{ flights: "Search domestic flights", hotels: "Find a hotel", apartments: "Find an apartment", transfers: "Request a transfer" }[tab]}</p>
        ) : (
          <div role="tablist" aria-label="Choose a service" className="grid grid-cols-4 gap-1 sm:flex">
            {tabs.map((t) => (
              <button
                key={t.id}
                id={`${uid}-tab-${t.id}`}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                aria-controls={`${uid}-panel`}
                onClick={() => {
                  setTab(t.id);
                  setErrors({});
                }}
                className={`flex min-h-13 min-w-0 flex-col items-center justify-center gap-1 rounded-2xl text-[0.72rem] font-semibold transition-colors max-[359px]:text-[0.66rem] sm:min-h-11 sm:flex-row sm:gap-2 sm:rounded-full sm:px-4 sm:text-sm ${tab === t.id ? "bg-midnight text-white" : "text-graphite/75 hover:bg-white hover:text-midnight"}`}
              >
                <t.icon className={`size-4 ${tab === t.id ? "text-gold" : ""}`} strokeWidth={1.8} />
                {t.short ? <><span className="sm:hidden">{t.short}</span><span className="max-sm:hidden">{t.label}</span></> : t.label}
              </button>
            ))}
          </div>
        )}
        {tab === "flights" && (
          <Segmented label="Trip type" value={v.trip as "return" | "oneway"} onChange={(x) => set("trip", x)} options={[{ value: "return", label: "Round trip" }, { value: "oneway", label: "One way" }]} />
        )}
      </div>

      <form id={`${uid}-panel`} role={only ? undefined : "tabpanel"} aria-labelledby={only ? undefined : `${uid}-tab-${tab}`} aria-label={only ? "Search" : undefined} onSubmit={onSubmit} noValidate>
        {tab === "flights" && (
          <div className="panel-in grid gap-2 sm:grid-cols-2 xl:grid-cols-12">
            <div className="relative grid gap-2 sm:col-span-2 sm:grid-cols-2 xl:col-span-6">
              <Field label="From" icon={PlaneTakeoff} htmlFor={fid("from")} error={errors.from}>
                <Select id={fid("from")} value={String(v.from)} onChange={(x) => set("from", x)} invalid={!!errors.from}>
                  <option value="">Choose airport</option>
                  {airportOptions(flightAirports)}
                </Select>
              </Field>
              <Field label="To" icon={PlaneLanding} htmlFor={fid("to")} error={errors.to} className="sm:[--pl:1.75rem]">
                <Select id={fid("to")} value={String(v.to)} onChange={(x) => set("to", x)} invalid={!!errors.to}>
                  <option value="">Choose airport</option>
                  {airportOptions(flightAirports.filter((a) => a.slug !== v.from))}
                </Select>
              </Field>
              <button type="button" onClick={() => update({ from: v.to, to: v.from })} aria-label="Swap airports" className="absolute right-11 top-1/2 z-20 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-mist bg-ivory text-midnight shadow-sm transition hover:border-gold hover:bg-gold max-sm:rotate-90 sm:left-1/2 sm:right-auto sm:-translate-x-1/2">
                <ArrowLeftRight className="size-4" strokeWidth={1.8} />
              </button>
            </div>
            <div className={v.trip === "return" ? pair : "contents"}>
              <DateField label="Departure" id={fid("depart")} value={String(v.depart)} min={min} onChange={(x) => update(v.return && String(v.return) < x ? { depart: x, return: x } : { depart: x })} error={errors.depart} className={v.trip === "oneway" ? "sm:col-span-2 xl:col-span-6" : "xl:col-span-3"} />
              {v.trip === "return" && <DateField label="Return" id={fid("return")} value={String(v.return)} min={String(v.depart) || min} onChange={(x) => set("return", x)} error={errors.return} className="xl:col-span-3" />}
            </div>
            <Field label="Passengers" icon={Users} htmlFor={fid("adults")} error={errors.infants ?? errors.adults} className="xl:col-span-5">
              <CounterPopover
                id={fid("adults")}
                values={v as Record<string, number>}
                onChange={set}
                summary={[plural(Number(v.adults), "adult"), Number(v.children) && plural(Number(v.children), "child", "children"), Number(v.infants) && plural(Number(v.infants), "infant")].filter(Boolean).join(", ")}
                counters={[
                  { key: "adults", label: "Adults", hint: "12 years and over", min: 1, max: 9 },
                  { key: "children", label: "Children", hint: "2 to 11 years", min: 0, max: 8 },
                  { key: "infants", label: "Infants", hint: "Under 2, on lap", min: 0, max: 4 },
                ]}
              />
            </Field>
            <Field label="Preferred airline (optional)" icon={Plane} htmlFor={fid("airline")} className={`xl:col-span-4 ${more || v.airline ? "" : "max-sm:hidden"}`}>
              <input id={fid("airline")} list={`${uid}-airlines`} maxLength={60} className={inputClass} placeholder="No preference" value={String(v.airline)} onChange={(e) => set("airline", e.target.value)} autoComplete="off" />
              <datalist id={`${uid}-airlines`}>
                <option value="Africa World Airlines" />
                <option value="PassionAir" />
              </datalist>
            </Field>
            {!more && !v.airline && <MoreButton onClick={() => setMore(true)}>Choose an airline (optional)</MoreButton>}
            <Submit loading={submitting} className="sm:col-span-2 xl:col-span-3">Search flights</Submit>
          </div>
        )}

        {(tab === "hotels" || tab === "apartments") && (
          <div className="panel-in grid gap-2 sm:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1.25fr_auto]">
            <Field label="Destination" icon={MapPin} htmlFor={fid("destination")} error={errors.destination} className="sm:col-span-2 xl:col-span-1">
              <Select id={fid("destination")} value={String(v.destination)} onChange={(x) => set("destination", x)} invalid={!!errors.destination}>
                <option value="">Choose a place in Ghana</option>
                {options.destinations.map((d) => (
                  <option key={d.slug} value={d.slug}>{d.name}</option>
                ))}
              </Select>
            </Field>
            <div className={pair}>
              <DateField label="Check-in" id={fid("checkIn")} value={String(v.checkIn)} min={min} onChange={(x) => update(v.checkOut && String(v.checkOut) <= x ? { checkIn: x, checkOut: "" } : { checkIn: x })} error={errors.checkIn} />
              <DateField label="Check-out" id={fid("checkOut")} value={String(v.checkOut)} min={String(v.checkIn) || min} onChange={(x) => set("checkOut", x)} error={errors.checkOut} />
            </div>
            <Field label="Guests" icon={Users} htmlFor={fid("adults")} className="sm:col-span-2 xl:col-span-1">
              <CounterPopover
                id={fid("adults")}
                values={v as Record<string, number>}
                onChange={set}
                summary={[plural(Number(v.adults), "adult"), Number(v.children) && plural(Number(v.children), "child", "children")].filter(Boolean).join(", ")}
                counters={[
                  { key: "adults", label: "Adults", min: 1, max: 60 },
                  { key: "children", label: "Children", hint: "0 to 17 years", min: 0, max: 20 },
                ]}
              />
            </Field>
            <Submit loading={submitting} className="sm:col-span-2 xl:col-span-1">{tab === "hotels" ? "Find hotels" : "Find apartments"}</Submit>
          </div>
        )}

        {tab === "transfers" && (
          <div className="panel-in grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
            <Field label="Type of transfer" icon={Car} htmlFor={fid("type")}>
              <Select id={fid("type")} value={String(v.type)} onChange={(x) => set("type", x)}>
                {Object.entries(transferTypes).map(([k, t]) => (
                  <option key={k} value={k}>{t.label}</option>
                ))}
              </Select>
            </Field>
            <Field label="Airport" icon={Plane} htmlFor={fid("airport")} error={errors.airport}>
              <Select id={fid("airport")} value={String(v.airport)} onChange={(x) => set("airport", x)}>{airportOptions(options.airports)}</Select>
            </Field>
            <Field label={toAirport ? "Pickup location" : "Destination"} icon={MapPin} htmlFor={fid("place")} error={errors.place} className="sm:col-span-2">
              <input id={fid("place")} maxLength={160} className={inputClass} placeholder="Hotel, apartment or address" value={String(v.place)} onChange={(e) => set("place", e.target.value)} aria-invalid={!!errors.place || undefined} />
            </Field>
            <div className={pair}>
              <DateField label="Pickup date" id={fid("date")} value={String(v.date)} min={min} onChange={(x) => set("date", x)} error={errors.date} />
              <Field label="Pickup time" icon={Clock} htmlFor={fid("time")} error={errors.time}>
                <input id={fid("time")} type="time" className={inputClass} value={String(v.time)} onChange={(e) => set("time", e.target.value)} />
              </Field>
            </div>
            <Field label="Passengers and luggage" icon={Users} htmlFor={fid("passengers")}>
              <CounterPopover
                id={fid("passengers")}
                values={v as Record<string, number>}
                onChange={set}
                summary={`${plural(Number(v.passengers), "passenger")}, ${plural(Number(v.luggage), "bag")}`}
                counters={[
                  { key: "passengers", label: "Passengers", min: 1, max: 60 },
                  { key: "luggage", label: "Luggage items", min: 0, max: 80 },
                ]}
              />
            </Field>
            <Field label="Preferred vehicle (optional)" icon={Car} htmlFor={fid("vehicle")} error={errors.vehicle} className={more || v.vehicle ? "" : "max-sm:hidden"}>
              <Select id={fid("vehicle")} value={String(v.vehicle)} onChange={(x) => set("vehicle", x)}>
                <option value="">No preference</option>
                {options.vehicles.map((x) => (
                  <option key={x.id} value={x.id} disabled={x.capacity < Number(v.passengers)}>{x.name} (up to {x.capacity})</option>
                ))}
              </Select>
            </Field>
            {!more && !v.vehicle && <MoreButton onClick={() => setMore(true)}>Choose a vehicle (optional)</MoreButton>}
            <Submit loading={submitting} className="sm:col-span-2 xl:col-span-4">Request airport transfer</Submit>
          </div>
        )}

        <p className="mt-2.5 px-1 text-[0.8rem] leading-snug sm:mt-3 sm:text-[0.82rem] sm:leading-relaxed text-graphite/70">
          {tab === "flights" && "Domestic flights only. We check current airline schedules and fares for your dates and reply with options."}
          {(tab === "hotels" || tab === "apartments") && "Reservations are requests. We confirm availability with the property before anything is booked."}
          {tab === "transfers" && "Rates are on request: we send you a quotation. You don't pay on this website."}
        </p>
      </form>
    </div>
  );
}

/** Phones only: shows the optional field. */
function MoreButton({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return <button type="button" onClick={onClick} className="min-h-10 justify-self-start px-1.5 text-sm font-semibold text-midnight underline decoration-gold decoration-2 underline-offset-4 sm:hidden">{children}</button>;
}

/** Two fields that belong together, side by side except on the narrowest phones. */
const pair = "grid gap-2 min-[360px]:grid-cols-2 sm:contents";

function DateField({ label, id, value, min, onChange, error, className }: { label: string; id: string; value: string; min: string; onChange: (v: string) => void; error?: string; className?: string }) {
  return (
    <Field label={label} icon={CalendarDays} htmlFor={id} error={error} className={className}>
      <input id={id} type="date" className={`${inputClass} ${value ? "" : "pointer-coarse:text-transparent"}`} value={value} min={min} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error || undefined} aria-describedby={error ? `${id}-error` : undefined} />
      {/* iPhones show nothing at all in an empty date field. */}
      {!value && <span aria-hidden className="pointer-events-none absolute left-[var(--pl,1rem)] top-7 hidden text-[0.95rem] font-medium text-graphite/60 pointer-coarse:block sm:top-8">Choose date</span>}
    </Field>
  );
}

function Submit({ children, loading, className = "" }: { children: ReactNode; loading: boolean; className?: string }) {
  return (
    <button type="submit" disabled={loading} aria-busy={loading} className={`group inline-flex min-h-13 items-center justify-center gap-3 rounded-xl bg-midnight px-4 text-[0.95rem] font-semibold text-white transition duration-300 hover:bg-graphite disabled:opacity-70 sm:min-h-[4.25rem] ${className}`}>
      {loading && <span className="size-4 animate-spin rounded-full border-2 border-gold border-r-transparent" aria-hidden />}
      {children}
      <span className="inline-flex size-7 items-center justify-center rounded-full bg-gold text-midnight transition-transform duration-500 ease-premium group-hover:translate-x-1">
        <ArrowRight className="size-3.5" strokeWidth={2.2} />
      </span>
    </button>
  );
}
