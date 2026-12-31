"use client";

import { startTransition, useActionState, useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/server/admin-actions";

export const input = "mt-1 block w-full rounded-md border border-[#c9d2de] bg-white px-3 py-2 text-[0.95rem] font-normal text-midnight focus:border-midnight focus:outline-none focus:ring-3 focus:ring-gold/35";
export const label = "block text-sm font-semibold text-midnight";

const styles = {
  primary: "bg-midnight text-white hover:bg-graphite",
  quiet: "border border-[#c9d2de] bg-white text-midnight hover:border-midnight",
  danger: "border border-red-300 bg-white text-red-800 hover:bg-red-50",
};

export function Submit({ children, tone = "primary", name, value, confirm }: { children: ReactNode; tone?: keyof typeof styles; name?: string; value?: string; confirm?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" name={name} value={value} disabled={pending} onClick={(e) => confirm && !window.confirm(confirm) && e.preventDefault()}
      className={`inline-flex min-h-10 items-center justify-center whitespace-nowrap rounded-md px-4 text-sm font-semibold transition disabled:opacity-50 ${styles[tone]}`}>
      {children}
    </button>
  );
}

/** Form bound to a server action, with its result shown underneath. */
export function ActionForm({ action, children, className = "", reset }: { action: (s: FormState, fd: FormData) => Promise<FormState>; children: ReactNode; className?: string; reset?: boolean }) {
  const [state, run] = useActionState(action, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (reset && state.ok) ref.current?.reset();
  }, [state, reset]);
  // React clears a form after its action runs. Dispatching by hand keeps what was typed when the server reports a problem.
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget, (e.nativeEvent as SubmitEvent).submitter);
    startTransition(() => run(fd));
  };
  return (
    <form ref={ref} action={run} onSubmit={onSubmit} className={className}>
      {children}
      {(state.error || state.ok) && <p role={state.error ? "alert" : "status"} className={`basis-full rounded-md px-3 py-2 text-sm font-medium [grid-column:1/-1] ${state.error ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-900"}`}>{state.error ?? state.ok}</p>}
    </form>
  );
}
