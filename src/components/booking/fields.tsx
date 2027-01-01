"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Minus, Plus, type LucideIcon } from "lucide-react";

/* -------------------------------------------------------------------------- */
/* Field shell: label + icon + control + inline error                         */
/* -------------------------------------------------------------------------- */

export function Field({
  label,
  icon: Icon,
  error,
  htmlFor,
  children,
  className = "",
}: {
  label: string;
  icon?: LucideIcon;
  error?: string;
  htmlFor: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`group relative flex flex-col rounded-xl border bg-white transition-colors duration-300 focus-within:border-midnight/60 hover:border-midnight/30 ${
        error ? "border-red-500/70" : "border-mist"
      } ${className}`}
    >
      {/* The label lies over the control, so a tap anywhere in the box reaches the control. */}
      <label htmlFor={htmlFor} className="pointer-events-none absolute left-[var(--pl,1rem)] top-2 z-10 flex items-center sm:top-2.5 gap-1.5 text-[0.78rem] font-semibold text-graphite/70">
        {Icon && <Icon className="size-3.5 text-gold" strokeWidth={2} aria-hidden />}
        {label}
      </label>
      {children}
      {error && (
        <p id={`${htmlFor}-error`} className="-mt-1 pb-2 pl-[var(--pl,1rem)] pr-3 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export const inputClass =
  "h-[3.75rem] w-full min-w-0 rounded-xl bg-transparent pb-1.5 pl-[var(--pl,1rem)] pr-3 pt-6.5 text-[0.95rem] font-semibold text-midnight placeholder:font-medium placeholder:text-graphite/60 focus:outline-none sm:h-[4.25rem] sm:pb-2.5 sm:pt-7.5";

export function Select({ id, value, onChange, invalid, children }: { id: string; value: string; onChange: (v: string) => void; invalid?: boolean; children: ReactNode }) {
  return (
    <span className="relative block">
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        className={`${inputClass} cursor-pointer appearance-none truncate pr-10!`}
      >
        {children}
      </select>
      <ChevronDown aria-hidden className="pointer-events-none absolute bottom-3 right-3.5 size-4 sm:bottom-4 text-graphite/50" />
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Counter popover (travellers, guests & rooms)                               */
/* -------------------------------------------------------------------------- */

export type Counter = { key: string; label: string; hint?: string; min: number; max: number };

export function CounterPopover({
  id,
  counters,
  values,
  onChange,
  summary,
  footer,
}: {
  id: string;
  counters: Counter[];
  values: Record<string, number>;
  onChange: (key: string, v: number) => void;
  summary: string;
  footer?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        id={id}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className={`${inputClass} flex items-center justify-between gap-2 text-left`}
      >
        <span className="truncate">{summary}</span>
        <ChevronDown className={`mr-0.5 size-4 shrink-0 text-graphite/50 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 top-[calc(100%+0.3rem)] z-30 w-[min(19rem,100%)] min-w-68 rounded-xl border border-mist bg-white p-4 shadow-[0_24px_60px_-20px_rgba(6,21,46,0.35)] max-lg:left-0 max-lg:right-auto"
          >
            <ul className="space-y-4">
              {counters.map((c) => {
                const v = values[c.key] ?? c.min;
                return (
                  <li key={c.key} className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-midnight">{c.label}</p>
                      {c.hint && <p className="text-xs text-graphite/55">{c.hint}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        aria-label={`Fewer ${c.label.toLowerCase()}`}
                        disabled={v <= c.min}
                        onClick={() => onChange(c.key, v - 1)}
                        className="inline-flex size-11 items-center justify-center rounded-full border border-mist text-midnight transition hover:border-midnight disabled:opacity-30 disabled:hover:border-mist"
                      >
                        <Minus className="size-3.5" />
                      </button>
                      <span className="w-5 text-center text-sm font-bold tabular-nums" aria-live="polite">{v}</span>
                      <button
                        type="button"
                        aria-label={`More ${c.label.toLowerCase()}`}
                        disabled={v >= c.max}
                        onClick={() => onChange(c.key, v + 1)}
                        className="inline-flex size-11 items-center justify-center rounded-full border border-mist text-midnight transition hover:border-midnight disabled:opacity-30 disabled:hover:border-mist"
                      >
                        <Plus className="size-3.5" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
            {footer && <div className="mt-4 border-t border-mist pt-4">{footer}</div>}
            <button type="button" onClick={() => setOpen(false)} className="mt-4 w-full rounded-full bg-midnight py-2.5 text-sm font-semibold text-white transition hover:bg-graphite">
              Done
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Segmented control                                                          */
/* -------------------------------------------------------------------------- */

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex self-start rounded-full border border-mist bg-white p-1 lg:self-auto">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`min-h-9 rounded-full px-3.5 text-xs font-semibold transition sm:min-h-8 ${
            value === o.value ? "bg-midnight text-white" : "text-graphite/70 hover:text-midnight"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
