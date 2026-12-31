"use client";

import { startTransition, useActionState } from "react";
import { fmtDate, money, statusLabels, statusMeaning } from "@/lib/booking";
import { trackBooking, type TrackState } from "@/lib/server/track";
import { Button } from "@/components/ui/Button";

const field = "mt-1.5 h-12 w-full rounded-lg border border-mist bg-white px-3.5 font-normal text-midnight";

export function TrackForm({ reference }: { reference: string }) {
  const [state, action, pending] = useActionState<TrackState, FormData>(trackBooking, {});
  const b = state.booking;
  return (
    <div className="grid gap-6">
      <form action={action} onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => action(fd)); }} className="grid gap-5 rounded-[1.25rem] bg-white p-6 text-sm font-semibold text-midnight ring-1 ring-mist sm:grid-cols-2 sm:p-9">
        <label>Booking reference<input name="reference" required defaultValue={b?.reference ?? reference} placeholder="AT-000000-XXXXX" autoComplete="off" className={`${field} uppercase`} /></label>
        <label>Email address<input name="email" type="email" required autoComplete="email" className={field} /></label>
        <Button type="submit" variant="navy" size="lg" loading={pending} className="sm:col-span-2">Check status</Button>
        {state.error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-red-700 sm:col-span-2">{state.error}</p>}
      </form>
      {b && (
        <section role="status" className="rounded-[1.25rem] bg-midnight p-7 text-white sm:p-9">
          <p className="font-mono text-sm text-white/85">{b.reference}</p>
          <h2 className="mt-2 font-display text-4xl">{statusLabels[b.status]}</h2>
          <p className="mt-2 text-white/90">{statusMeaning[b.status]}</p>
          <dl className="mt-6 grid gap-4 border-t border-white/15 pt-6 sm:grid-cols-3">
            <div><dt className="text-sm text-white/75">Request</dt><dd className="mt-1 font-semibold">{b.title}</dd></div>
            {b.start_date && <div><dt className="text-sm text-white/75">Dates</dt><dd className="mt-1 font-semibold">{fmtDate(b.start_date)}{b.end_date && ` to ${fmtDate(b.end_date)}`}</dd></div>}
            {(b.amount ?? b.estimate) != null && <div><dt className="text-sm text-white/75">{b.amount != null ? "Amount" : "Estimate"}</dt><dd className="mt-1 font-semibold">{money(b.amount ?? b.estimate)}</dd></div>}
          </dl>
        </section>
      )}
    </div>
  );
}
