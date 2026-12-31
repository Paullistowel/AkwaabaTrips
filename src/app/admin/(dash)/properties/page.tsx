import Image from "next/image";
import Link from "next/link";
import { money } from "@/lib/booking";
import { setListingStatusAction } from "@/lib/server/admin-actions";
import { requireUser } from "@/lib/server/auth";
import { query } from "@/lib/server/db";
import { ActionForm, Submit } from "@/components/admin/ui";
import { Panel, Title, linkButton } from "@/components/admin/parts";

type Row = { id: number; name: string; area: string; region: string; price_per_night: number | null; listing_status: string; availability_status: string; is_sample: boolean; src: string | null; photos: number };
const live: Record<string, string> = { draft: "Draft", pending: "Pending approval", approved: "Live", archived: "Archived" };
const avail: Record<string, string> = { available: "Available", on_request: "On request", unavailable: "Unavailable" };

export default async function PropertiesPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  await requireUser("admin");
  const category = (await searchParams).category === "apartment" ? "apartment" : "hotel";
  const rows = await query<Row>(
    `select p.id, p.name, p.area, r.name as region, p.price_per_night, p.listing_status, p.availability_status, p.is_sample,
       (select src from property_photos where property_id = p.id order by sort, id limit 1) as src, (select count(*) from property_photos where property_id = p.id)::int as photos
     from properties p join regions r on r.slug = p.region_slug where p.category = $1 order by array_position(array['pending','draft','approved','archived'], p.listing_status), p.name`, [category]);
  return (
    <>
      <Title action={<Link href={`/admin/properties/new?category=${category}`} className={linkButton}>Add {category === "hotel" ? "a hotel" : "an apartment"}</Link>}>{category === "hotel" ? "Hotels" : "Apartments"}</Title>
      <Panel>
        {rows.length ? (
          <ul className="divide-y divide-mist">
            {rows.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-4 py-3">
                <span className="relative block size-16 shrink-0 overflow-hidden rounded-md bg-mist">{p.src && <Image src={p.src} alt="" fill sizes="64px" className="object-cover" />}</span>
                <div className="min-w-48 flex-1"><Link href={`/admin/properties/${p.id}`} className="font-semibold underline underline-offset-4">{p.name}</Link>{p.is_sample && <span className="ml-2 rounded bg-gold px-1.5 py-0.5 text-xs font-bold">Sample</span>}<p className="text-sm text-graphite/80">{[p.area, p.region].filter(Boolean).join(", ")} · {p.photos} photos</p></div>
                <p className="w-36 text-sm">{p.price_per_night != null ? money(p.price_per_night) : "No price set"}</p>
                <p className="w-40 text-sm"><strong>{live[p.listing_status]}</strong><br />{avail[p.availability_status]}</p>
                <ActionForm action={setListingStatusAction} className="flex w-44 flex-wrap gap-2"><input type="hidden" name="id" value={p.id} />{p.listing_status === "approved" ? <Submit tone="quiet" name="listing" value="archived">Take offline</Submit> : <Submit tone="quiet" name="listing" value="approved">Approve</Submit>}</ActionForm>
              </li>
            ))}
          </ul>
        ) : <p className="text-graphite/80">No {category === "hotel" ? "hotels" : "apartments"} yet. Add the first one with the button above.</p>}
      </Panel>
    </>
  );
}
