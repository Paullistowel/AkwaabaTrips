import Link from "next/link";
import { bookingStatuses, fmtDate, serviceLabels, statusLabels, type BookingService, type BookingStatus } from "@/lib/booking";
import { query } from "@/lib/server/db";
import { requireUser } from "@/lib/server/auth";
import { Panel, Status, Title } from "@/components/admin/parts";

type Recent = { reference: string; service: BookingService; title: string; contact_name: string; status: BookingStatus; created_at: Date };

export default async function OverviewPage({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const user = await requireUser();
  const [counts, recent, upcoming, pending] = await Promise.all([
    query<{ service: BookingService; status: BookingStatus; n: number }>("select service, status, count(*)::int as n from bookings group by 1, 2"),
    query<Recent>("select reference, service, title, contact_name, status, created_at from bookings order by created_at desc limit 8"),
    query<Recent & { start_date: string }>("select reference, service, title, contact_name, status, start_date from bookings where start_date between current_date and current_date + 14 and status not in ('cancelled','completed') order by start_date limit 8"),
    query<{ id: number; name: string }>("select id, name from properties where listing_status = 'pending' order by name"),
  ]);
  const get = (s: string, st: string) => counts.find((c) => c.service === s && c.status === st)?.n ?? 0;
  const total = (st: string) => counts.filter((c) => c.status === st).reduce((a, c) => a + c.n, 0);
  const rows = Object.keys(serviceLabels) as BookingService[];
  return (
    <>
      <Title>Overview</Title>
      {(await searchParams).denied && <p role="alert" className="mb-5 rounded-md bg-red-50 px-4 py-3 text-red-800">Only administrators can open that page.</p>}
      <Panel title="Bookings by service">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[44rem] text-left text-[0.95rem]">
            <thead><tr className="border-b border-[#dde3eb] text-sm"><th className="py-2 font-semibold">Service</th>{bookingStatuses.map((s) => <th key={s} className="px-2 py-2 text-right font-semibold">{statusLabels[s]}</th>)}</tr></thead>
            <tbody>{rows.map((s) => <tr key={s} className="border-b border-mist"><th scope="row" className="py-2.5 font-semibold"><Link href={`/admin/bookings?service=${s}`} className="hover:underline">{serviceLabels[s]}</Link></th>{bookingStatuses.map((st) => <td key={st} className={`px-2 py-2.5 text-right tabular-nums ${get(s, st) ? "font-semibold" : "text-graphite/75"}`}>{get(s, st)}</td>)}</tr>)}</tbody>
            <tfoot><tr><th scope="row" className="py-2.5">All services</th>{bookingStatuses.map((st) => <td key={st} className="px-2 py-2.5 text-right font-bold tabular-nums"><Link href={`/admin/bookings?status=${st}`} className="hover:underline">{total(st)}</Link></td>)}</tr></tfoot>
          </table>
        </div>
      </Panel>
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Panel title="Latest requests"><List items={recent} empty="No requests yet. New ones appear here as soon as a customer sends them." /></Panel>
        <Panel title="Starting in the next 14 days"><List items={upcoming} empty="Nothing starts in the next two weeks." date /></Panel>
      </div>
      {user.role === "admin" && pending.length > 0 && (
        <Panel title="Listings waiting for approval" className="mt-5"><ul className="flex flex-wrap gap-2">{pending.map((p) => <li key={p.id}><Link href={`/admin/properties/${p.id}`} className="inline-flex rounded-md border border-[#c9d2de] px-3 py-2 text-sm font-semibold hover:border-midnight">{p.name}</Link></li>)}</ul></Panel>
      )}
    </>
  );
}

function List({ items, empty, date }: { items: (Recent & { start_date?: string })[]; empty: string; date?: boolean }) {
  if (!items.length) return <p className="text-graphite/80">{empty}</p>;
  return (
    <ul className="divide-y divide-mist">
      {items.map((b) => (
        <li key={b.reference}><Link href={`/admin/bookings/${b.reference}`} className="flex items-center justify-between gap-3 py-2.5 hover:bg-ivory"><span className="min-w-0"><span className="block truncate font-semibold">{b.title}</span><span className="block truncate text-sm text-graphite/80">{b.contact_name}, {date ? fmtDate(b.start_date) : fmtDate(new Date(b.created_at).toISOString())}</span></span><Status value={b.status} /></Link></li>
      ))}
    </ul>
  );
}
