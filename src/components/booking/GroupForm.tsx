"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { addDays, apartmentSearch, fieldErrors, stayPurposes, toQuery, today } from "@/lib/booking";
import { buttonClass } from "@/components/ui/Button";

const field = "mt-1.5 h-12 w-full rounded-lg border border-mist bg-white px-3 font-normal text-midnight";

/** First step of a group or party enquiry; contact details follow on /enquire. */
export function GroupForm({ destinations }: { destinations: { slug: string; name: string }[] }) {
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [checkIn, setIn] = useState("");
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const parsed = apartmentSearch.safeParse({ service: "apartments", children: 0, ...Object.fromEntries(new FormData(e.currentTarget)) });
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    router.push(`/enquire?${toQuery(parsed.data)}`);
  };
  const err = (k: string) => errors[k] && <span role="alert" className="mt-1 block text-sm font-medium text-red-700">{errors[k]}</span>;
  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-x-3 gap-y-4 self-start rounded-[1.25rem] bg-white p-4 text-sm font-semibold text-midnight ring-1 ring-mist grid-cols-2 sm:gap-5 sm:p-9">
      <h2 className="font-display text-2xl sm:text-3xl font-normal col-span-2">Tell us about the group</h2>
      <label className="col-span-2">What&apos;s the occasion?
        <select name="purpose" className={field}>{stayPurposes.map((p) => <option key={p}>{p}</option>)}</select>
      </label>
      <label className="col-span-2">Where?
        <select name="destination" defaultValue="kumasi" className={field}>{destinations.map((d) => <option key={d.slug} value={d.slug}>{d.name}</option>)}</select>
        {err("destination")}
      </label>
      <label>Check-in<input name="checkIn" type="date" min={today()} value={checkIn} onChange={(e) => setIn(e.target.value)} className={field} />{err("checkIn")}</label>
      <label>Check-out<input name="checkOut" type="date" min={checkIn ? addDays(1, checkIn) : today()} className={field} />{err("checkOut")}</label>
      <label>People staying<input name="adults" type="number" min={1} max={60} defaultValue={8} className={field} />{err("adults")}</label>
      <label>Apartments needed<input name="rooms" type="number" min={1} max={20} defaultValue={1} className={field} />{err("rooms")}</label>
      <p className="font-normal leading-relaxed text-graphite/80 col-span-2">On the next step you can add visitor numbers, music, catering and your budget.</p>
      <button type="submit" className={buttonClass("navy", "lg", "col-span-2")}>Continue</button>
    </form>
  );
}
