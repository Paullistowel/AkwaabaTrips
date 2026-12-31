"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type FormEvent } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";
import { today } from "@/lib/booking";

type Option = { value: string; label: string };
export type FilterConfig = { regions: Option[]; cities: (Option & { region: string })[]; kinds?: Option[]; classes?: Option[]; collections?: Option[]; areas?: string[]; amenities: Option[] };

const control = "mt-1.5 h-11 w-full rounded-lg border border-mist bg-white px-3 text-[0.95rem] text-midnight focus:border-midnight focus:outline-none focus:ring-4 focus:ring-gold/25";

/** Filters live in the URL, so results can be shared, bookmarked and rendered on the server. */
export function FilterBar({ action, values, config }: { action: string; values: Record<string, string>; config: FilterConfig }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [pending, start] = useTransition();
  const [open, setOpen] = useState(false);
  const [region, setRegion] = useState(values.region ?? "");
  const [checkIn, setCheckIn] = useState(values.checkIn ?? "");

  const apply = () => {
    const fd = new FormData(form.current!);
    const q = new URLSearchParams();
    for (const [k, v] of fd) if (v && !(k === "amenities" || k === "type")) q.set(k, String(v));
    for (const k of ["amenities", "type"]) if (fd.getAll(k).length) q.set(k, fd.getAll(k).join(","));
    start(() => router.push(`${action}?${q}`, { scroll: false }));
  };
  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setOpen(false);
    apply();
  };
  const active = Object.entries(values).filter(([, v]) => v).length;
  const list = (v?: string) => (v ? v.split(",") : []);
  const select = (name: string, label: string, options: Option[], any: string) => (
    <label className="text-sm font-semibold text-midnight">
      {label}
      <select name={name} defaultValue={values[name] ?? ""} onChange={apply} className={`${control} font-normal`}>
        <option value="">{any}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
  const checks = (name: string, label: string, options: Option[]) => (
    <fieldset>
      <legend className="text-sm font-semibold text-midnight">{label}</legend>
      <div className="mt-2 grid gap-1.5">
        {options.map((o) => (
          <label key={o.value} className="flex min-h-7 cursor-pointer items-center gap-2.5 text-[0.95rem] text-graphite">
            <input type="checkbox" name={name} value={o.value} defaultChecked={list(values[name]).includes(o.value)} onChange={apply} className="size-4 accent-midnight" />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <div>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className={buttonClass("outline-dark", "md", "w-full lg:hidden")}>
        {open ? <X className="size-4" /> : <SlidersHorizontal className="size-4" />} {open ? "Close filters" : `Filters${active ? ` (${active})` : ""}`}
      </button>
      <form ref={form} onSubmit={onSubmit} aria-busy={pending} className={`${open ? "mt-4 grid" : "hidden"} gap-5 rounded-[1.1rem] bg-white p-5 ring-1 ring-mist lg:grid ${pending ? "opacity-60" : ""}`}>
        <label className="text-sm font-semibold text-midnight">
          Name or area
          <input name="q" defaultValue={values.q ?? ""} maxLength={80} placeholder="Search" className={`${control} font-normal`} />
        </label>
        <label className="text-sm font-semibold text-midnight">
          Region
          <select name="region" value={region} onChange={(e) => { setRegion(e.target.value); (form.current!.elements.namedItem("city") as HTMLSelectElement).value = ""; setTimeout(apply); }} className={`${control} font-normal`}>
            <option value="">All regions</option>
            {config.regions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </label>
        {select("city", "City", config.cities.filter((c) => !region || c.region === region), "All cities")}
        {config.areas && select("area", "Kumasi area", config.areas.map((a) => ({ value: a, label: a })), "Any area")}
        {config.collections && select("collection", "Collection", config.collections, "All collections")}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-1 xl:grid-cols-2">
          <label className="text-sm font-semibold text-midnight">Check-in<input type="date" name="checkIn" min={today()} defaultValue={values.checkIn} onChange={(e) => setCheckIn(e.target.value)} className={`${control} font-normal`} /></label>
          <label className="text-sm font-semibold text-midnight">Check-out<input type="date" name="checkOut" min={checkIn || today()} defaultValue={values.checkOut} className={`${control} font-normal`} /></label>
        </div>
        <label className="text-sm font-semibold text-midnight">Guests<input type="number" name="guests" min={1} max={80} defaultValue={values.guests} inputMode="numeric" className={`${control} font-normal`} /></label>
        <fieldset>
          <legend className="text-sm font-semibold text-midnight">Price per night (GH₵)</legend>
          <div className="mt-1.5 grid grid-cols-2 gap-3 [&_input]:mt-0">
            <input type="number" name="min" min={0} defaultValue={values.min} placeholder="Min" aria-label="Minimum price" className={control} />
            <input type="number" name="max" min={0} defaultValue={values.max} placeholder="Max" aria-label="Maximum price" className={control} />
          </div>
          <p className="mt-1.5 text-[0.82rem] text-graphite/75">Hides places without a confirmed rate.</p>
        </fieldset>
        {config.classes && select("class", "Hotel category", config.classes, "Any category")}
        {select("rating", "Guest rating", [{ value: "4", label: "4 and above" }, { value: "3", label: "3 and above" }], "Any rating")}
        {config.kinds && checks("type", "Type of place", config.kinds)}
        {checks("amenities", "Facilities", config.amenities)}
        <div className="flex gap-2">
          <button type="submit" className={buttonClass("navy", "md", "flex-1")}>Apply</button>
          <button type="button" onClick={() => { window.location.href = action; }} className={buttonClass("outline-dark", "md")}>Clear</button>
        </div>
      </form>
    </div>
  );
}
