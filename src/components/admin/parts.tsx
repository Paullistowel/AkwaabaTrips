import type { ReactNode } from "react";
import { statusLabels, type BookingStatus } from "@/lib/booking";

const tones: Record<BookingStatus, string> = {
  pending: "bg-gold/35 text-midnight", under_review: "bg-sky-100 text-sky-900", awaiting_payment: "bg-orange-100 text-orange-900",
  confirmed: "bg-emerald-100 text-emerald-900", completed: "bg-mist text-graphite", cancelled: "bg-red-100 text-red-900",
};
export const Status = ({ value }: { value: BookingStatus }) => <span className={`inline-block whitespace-nowrap rounded px-2 py-0.5 text-xs font-bold ${tones[value]}`}>{statusLabels[value]}</span>;

export const Title = ({ children, action }: { children: ReactNode; action?: ReactNode }) => (
  <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold text-midnight">{children}</h1>{action}</div>
);
export const Panel = ({ title, note, children, className = "" }: { title?: string; note?: string; children: ReactNode; className?: string }) => (
  <section className={`min-w-0 rounded-lg bg-white p-5 ring-1 ring-[#dde3eb] ${className}`}>
    {title && <h2 className="text-lg font-bold text-midnight">{title}</h2>}
    {note && <p className="mt-1 text-sm text-graphite/80">{note}</p>}
    <div className={title ? "mt-4" : ""}>{children}</div>
  </section>
);
export const linkButton = "inline-flex min-h-10 items-center rounded-md bg-midnight px-4 text-sm font-semibold text-white hover:bg-graphite";
