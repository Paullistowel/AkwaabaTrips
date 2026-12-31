import Link from "next/link";
import { bookingStatuses, fmtDate, money, serviceLabels, statusLabels, type BookingService, type BookingStatus } from "@/lib/booking";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { Panel, Status, Title } from "@/components/admin/parts";
import { input } from "@/components/admin/ui";

type Row = { reference: string; service: BookingService; title: string; contact_name: string; contact_phone: string; email: string; start_date: string | null; end_date: string | null; estimate: number | null; amount: number | null; status: BookingStatus; created_at: Date; total: number };
const size = 30;

export default async function BookingsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireUser();
  const q = await searchParams;
  const page = Math.max(1, Math.floor(Number(q.page)) || 1);
  const like = q.q ? `%${q.q.trim().slice(0, 80).replace(/[\\%_]/g, "\\$&")}%` : null;
  const rows = await query<Row>(
    `select b.reference, b.service, b.title, b.contact_name, b.contact_phone, c.email, b.start_date, b.end_date, b.estimate, b.amount, b.status, b.created_at, count(*) over ()::int as total
     from bookings b join customers c on c.id = b.customer_id
     where ($1::text is null or b.service = $1) and ($2::text is null or b.status = $2) and ($3::text is null or b.reference ilike $3 or b.contact_name ilike $3 or c.email ilike $3 or b.contact_phone ilike $3 or b.title ilike $3)
     order by b.created_at desc limit ${size} offset $4`, [q.service || null, q.status || null, like, (page - 1) * size]);
  const total = rows[0]?.total ?? 0;
  const to = (p: number) => `/admin/bookings?${new URLSearchParams({ ...(q.service && { service: q.service }), ...(q.status && { status: q.status }), ...(q.q && { q: q.q }), page: String(p) })}`;
  return (
    <>
      <Title>Bookings and enquiries</Title>
      <form className="mb-5 grid gap-3 sm:grid-cols-[1fr_12rem_12rem_auto]">
        <input name="q" defaultValue={q.q} placeholder="Reference, name, email or phone" aria-label="Search bookings" className={input} />
        <select name="service" defaultValue={q.service ?? ""} aria-label="Service" className={input}><option value="">All services</option>{Object.entries(serviceLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        <select name="status" defaultValue={q.status ?? ""} aria-label="Status" className={input}><option value="">All statuses</option>{bookingStatuses.map((s) => <option key={s} value={s}>{statusLabels[s]}</option>)}</select>
        <button className="mt-1 min-h-10 rounded-md bg-midnight px-5 text-sm font-semibold text-white">Search</button>
      </form>
      <Panel>
        {rows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[60rem] text-left text-[0.92rem]">
              <thead><tr className="border-b border-[#dde3eb] text-sm">{["Reference", "Customer", "Service", "Dates", "Amount", "Status", "Submitted"].map((h) => <th key={h} className="py-2 pr-4 font-semibold">{h}</th>)}</tr></thead>
              <tbody>
                {rows.map((b) => (
                  <tr key={b.reference} className="border-b border-mist align-top hover:bg-ivory">
                    <td className="py-3 pr-4"><Link href={`/admin/bookings/${b.reference}`} className="font-mono text-sm font-semibold underline underline-offset-4">{b.reference}</Link></td>
                    <td className="py-3 pr-4"><span className="block font-semibold">{b.contact_name}</span><span className="text-sm text-graphite/80">{b.contact_phone}</span></td>
                    <td className="py-3 pr-4"><span className="block">{serviceLabels[b.service]}</span><span className="text-sm text-graphite/80">{b.title}</span></td>
                    <td className="py-3 pr-4 text-sm">{b.start_date ? fmtDate(b.start_date) : "Not given"}{b.end_date && <><br />to {fmtDate(b.end_date)}</>}</td>
                    <td className="py-3 pr-4">{b.amount != null ? <strong>{money(b.amount)}</strong> : b.estimate != null ? <>{money(b.estimate)} <span className="block text-sm text-graphite/80">estimate</span></> : <span className="text-sm text-graphite/80">To quote</span>}</td>
                    <td className="py-3 pr-4"><Status value={b.status} /></td>
                    <td className="py-3 text-sm">{fmtDate(new Date(b.created_at).toISOString())}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="text-graphite/80">No bookings match.</p>}
        {total > size && <p className="mt-4 flex items-center gap-4 text-sm">Page {page} of {Math.ceil(total / size)} {page > 1 && <Link href={to(page - 1)} className="font-semibold underline">Previous</Link>}{page * size < total && <Link href={to(page + 1)} className="font-semibold underline">Next</Link>}</p>}
      </Panel>
    </>
  );
}
