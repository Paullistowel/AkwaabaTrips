import type { Metadata } from "next";
import { collections } from "@/lib/content";
import { photos } from "@/lib/photos";
import { getDestination } from "@/lib/server/catalog";
import { PageHero } from "@/components/page/PageHero";
import { Listings, type ListingQuery } from "@/components/stays/Listings";

export const metadata: Metadata = { title: "Short-Stay Apartments", description: "Browse short-stay apartments, Airbnb-style homes, villas and holiday homes in Kumasi and across Ghana." };

export default async function BrowseApartmentsPage({ searchParams }: { searchParams: Promise<ListingQuery> }) {
  const q = await searchParams;
  const collection = collections.find((c) => c.slug === q.collection);
  const area = typeof q.area === "string" ? q.area.slice(0, 40) : undefined;
  const city = typeof q.city === "string" ? await getDestination(q.city) : null;
  return (
    <>
      <PageHero symbol="aban"
        title={collection?.title ?? (area ? `Apartments in ${area}` : city ? `Apartments in ${city.name}` : "Short-stay apartments")}
        text={collection?.text ?? "Furnished apartments, Airbnb-style homes, villas and holiday homes."}
        photo={collection?.image ?? photos.seaViewRoom}
        crumbs={[{ label: "Apartments", href: "/apartments" }, { label: "Browse" }]}
      />
      <section className="bg-ivory py-12 lg:py-16"><div className="container-st"><Listings category="apartment" action="/apartments/browse" searchParams={q} /></div></section>
    </>
  );
}
