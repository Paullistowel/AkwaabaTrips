"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, fmtDate, money, nightsBetween, plural, stayPurposes, toQuery, today } from "@/lib/booking";
import { buttonClass } from "@/components/ui/Button";

type Block = { start_date: string; end_date: string };
type Room = { id: number; name: string; price_per_night: number | null; max_guests: number };
type Props = {
  property: { slug: string; category: "hotel" | "apartment"; name: string; price: number | null; maxGuests: number | null; status: string; sample: boolean };
  rooms: Room[];
  blocks: Block[];
  initial: { checkIn?: string; checkOut?: string; guests?: number; room?: number };
};

const field = "mt-1.5 h-11 w-full rounded-lg border border-mist bg-white px-3 text-[0.95rem] text-midnight";

/** Dates, guests and estimated cost. Continues to the request form. */
export function ReserveCard({ property: p, rooms, blocks, initial }: Props) {
  const router = useRouter();
  const [checkIn, setIn] = useState(initial.checkIn ?? "");
  const [checkOut, setOut] = useState(initial.checkOut ?? "");
  const [guests, setGuests] = useState(Math.max(1, Math.min(initial.guests ?? 2, p.maxGuests ?? 60)));
  const [roomId, setRoom] = useState(initial.room ? String(initial.room) : "");
  const [units, setUnits] = useState(1);
  const [purpose, setPurpose] = useState("");
  const [error, setError] = useState("");

  const hotel = p.category === "hotel";
  const room = rooms.find((r) => String(r.id) === roomId);
  const rate = room ? room.price_per_night ?? p.price : p.price;
  const nights = checkIn && checkOut && checkOut > checkIn ? nightsBetween(checkIn, checkOut) : 0;
  const clash = nights > 0 && blocks.some((b) => b.start_date < checkOut && b.end_date > checkIn);

  if (p.status === "unavailable")
    return (
      <div className="rounded-[1.1rem] bg-white p-6 ring-1 ring-mist">
        <h2 className="font-display text-2xl text-midnight">Unavailable</h2>
        <p className="mt-2 text-graphite/80">{p.name} is not taking reservations at the moment.</p>
      </div>
    );

  const pick = (d: string) => {
    setError("");
    if (!checkIn || checkOut || d <= checkIn) {
      setIn(d);
      setOut("");
    } else setOut(d);
  };
  const submit = () => {
    if (!nights) return setError("Choose a check-in and a check-out date.");
    if (clash) return setError("Some of those nights are not available. Choose different dates.");
    if (room && guests > room.max_guests * units) return setError(`${room.name} holds ${plural(room.max_guests, "guest")}. Add another room or choose a larger one.`);
    router.push(`/enquire?${toQuery({ service: hotel ? "hotels" : "apartments", property: p.slug, room: roomId, checkIn, checkOut, adults: guests, children: 0, rooms: units, purpose })}`);
  };

  return (
    <section id="reserve" aria-labelledby="reserve-title" className="scroll-mt-28 rounded-[1.1rem] bg-white p-5 ring-1 ring-mist sm:p-6">
      <h2 id="reserve-title" className="font-display text-2xl text-midnight">{rate != null ? <>{money(rate)} <span className="font-sans text-base text-graphite/75">per night</span></> : "Rate on request"}</h2>
      <Calendar blocks={blocks} from={checkIn} to={checkOut} onPick={pick} />
      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="text-sm font-semibold text-midnight">Check-in<input type="date" min={today()} value={checkIn} onChange={(e) => { setIn(e.target.value); if (checkOut <= e.target.value) setOut(""); setError(""); }} className={`${field} font-normal`} /></label>
        <label className="text-sm font-semibold text-midnight">Check-out<input type="date" min={checkIn ? addDays(1, checkIn) : today()} value={checkOut} onChange={(e) => { setOut(e.target.value); setError(""); }} className={`${field} font-normal`} /></label>
        {rooms.length > 0 && (
          <label className="col-span-2 text-sm font-semibold text-midnight">Room type
            <select value={roomId} onChange={(e) => setRoom(e.target.value)} className={`${field} font-normal`}>
              <option value="">No preference</option>
              {rooms.map((r) => <option key={r.id} value={r.id}>{r.name}{r.price_per_night != null ? `, ${money(r.price_per_night)}` : ""}</option>)}
            </select>
          </label>
        )}
        <label className={`text-sm font-semibold text-midnight ${hotel ? "" : "col-span-2"}`}>Guests<input type="number" min={1} max={p.maxGuests ?? 60} value={guests} onChange={(e) => setGuests(Math.max(1, Math.min(Number(e.target.value) || 1, p.maxGuests ?? 60)))} className={`${field} font-normal`} /></label>
        {hotel && <label className="text-sm font-semibold text-midnight">Rooms<input type="number" min={1} max={20} value={units} onChange={(e) => setUnits(Math.max(1, Math.min(Number(e.target.value) || 1, 20)))} className={`${field} font-normal`} /></label>}
        {!hotel && (
          <label className="col-span-2 text-sm font-semibold text-midnight">Type of stay (optional)
            <select value={purpose} onChange={(e) => setPurpose(e.target.value)} className={`${field} font-normal`}>
              <option value="">Choose</option>
              {stayPurposes.map((x) => <option key={x}>{x}</option>)}
            </select>
          </label>
        )}
      </div>
      {nights > 0 && !clash && (
        <dl className="mt-4 border-t border-mist pt-4 text-[0.95rem]">
          {rate != null ? (
            <>
              <div className="flex justify-between text-graphite/80"><dt>{money(rate)} × {plural(nights, "night")}{units > 1 ? ` × ${units} rooms` : ""}</dt><dd>{money(rate * nights * units)}</dd></div>
              <div className="mt-2 flex justify-between text-lg font-bold text-midnight"><dt>Estimated total</dt><dd>{money(rate * nights * units)}</dd></div>
            </>
          ) : (
            <div className="flex justify-between text-graphite/80"><dt>{plural(nights, "night")}</dt><dd>We&apos;ll send you the rate</dd></div>
          )}
        </dl>
      )}
      {(error || clash) && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error || "Some of those nights are not available. Choose different dates."}</p>}
      <button type="button" onClick={submit} className={buttonClass("navy", "lg", "mt-5 w-full")}>{hotel ? "Book Now" : "Reserve Apartment"}</button>
      <p className="mt-3 text-sm leading-relaxed text-graphite/75">
        {p.sample
          ? "This is a sample listing. If you send a request we will look for a similar real apartment."
          : p.status === "available" ? "You are sending a request. It becomes a reservation once we confirm it with you." : "Awaiting confirmation: we check these dates with the property before anything is booked."}
      </p>
    </section>
  );
}

function Calendar({ blocks, from, to, onPick }: { blocks: Block[]; from: string; to: string; onPick: (d: string) => void }) {
  const now = today();
  const [month, setMonth] = useState((from || now).slice(0, 7));
  const first = `${month}-01`;
  const shift = (n: number) => {
    const d = new Date(`${first}T00:00:00Z`);
    d.setUTCMonth(d.getUTCMonth() + n);
    return d.toISOString().slice(0, 7);
  };
  const lead = (new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7;
  const days = nightsBetween(first, `${shift(1)}-01`);
  const label = new Date(`${first}T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  return (
    <div className="mt-4 rounded-xl bg-ivory p-3" role="group" aria-label="Availability calendar">
      <div className="flex items-center justify-between">
        <button type="button" disabled={month <= now.slice(0, 7)} onClick={() => setMonth(shift(-1))} aria-label="Previous month" className="inline-flex size-10 items-center justify-center rounded-full hover:bg-white disabled:opacity-30"><ChevronLeft className="size-4" /></button>
        <p className="text-sm font-bold text-midnight" aria-live="polite">{label}</p>
        <button type="button" onClick={() => setMonth(shift(1))} aria-label="Next month" className="inline-flex size-10 items-center justify-center rounded-full hover:bg-white"><ChevronRight className="size-4" /></button>
      </div>
      <div className="mt-1 grid grid-cols-7 text-center text-sm">
        {["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map((d) => <span key={d} className="py-1 text-xs font-semibold text-graphite/75" aria-hidden>{d}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: days }, (_, i) => {
          const d = addDays(i, first);
          const taken = blocks.some((b) => b.start_date <= d && d < b.end_date);
          // A taken night can still be a check-out day.
          const asCheckout = taken && !!from && !to && d > from && !blocks.some((b) => b.start_date < d && b.end_date > from);
          const off = d < now || (taken && !asCheckout);
          const edge = d === from || d === to;
          const inside = from && to && d > from && d < to;
          return (
            <button key={d} type="button" disabled={off} onClick={() => onPick(d)} aria-pressed={edge} aria-label={`${fmtDate(d)}${taken ? ", unavailable" : ""}`}
              className={`mx-auto flex h-10 w-full items-center justify-center tabular-nums transition ${edge ? "rounded-lg bg-midnight font-bold text-white" : inside ? "bg-gold/30 text-midnight" : off ? `text-graphite/40 ${taken ? "line-through" : ""}` : "rounded-lg text-midnight hover:bg-white"}`}>
              {i + 1}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-graphite/75">Crossed-out nights are unavailable.</p>
    </div>
  );
}
