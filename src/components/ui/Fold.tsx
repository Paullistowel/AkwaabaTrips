"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

/** A panel that opens and closes on phones. From the sm breakpoint up it is always open and its button is gone. */
export function Fold({ label, children, className = "", buttonClassName = "" }: { label: ReactNode; children: ReactNode; className?: string; buttonClassName?: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)} className={`flex min-h-12 w-full items-center gap-3 text-left sm:hidden ${buttonClassName}`}>
        <span className="min-w-0 flex-1">{label}</span>
        <ChevronDown aria-hidden className={`size-5 shrink-0 opacity-70 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      <div id={id} className={`${open ? "" : "max-sm:hidden"} ${className}`}>{children}</div>
    </>
  );
}
