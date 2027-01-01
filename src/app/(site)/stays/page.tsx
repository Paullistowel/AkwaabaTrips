import type { Metadata } from "next";
import { plural } from "@/lib/booking";
import { photos } from "@/lib/photos";
import { getRegions } from "@/lib/server/catalog";
import { PageHero } from "@/components/page/PageHero";
import { PhotoCard } from "@/components/page/DestinationCard";
import { Listings, type ListingQuery } from "@/components/stays/Listings";

export const metadata: Metadata = { title: "Accommodation Across Ghana", description: "Hotels, apartments, guest houses, villas and holiday homes in all 16 regions of Ghana." };

export default async function StaysPage({ searchParams }: { searchParams: Promise<ListingQuery> }) {
  const [q, regions] = await Promise.all([searchParams, getRegions()]);
  return (
    <>
      <PageHero symbol="aban" title="Accommodation across Ghana" text="Hotels, apartments and holiday homes in one directory, organised by region." photo={photos.adomi} crumbs={[{ label: "Stays" }]} />
      <section className="bg-ivory section-tight">
        <div className="container-st">
          <p className="mb-4 max-w-2xl text-[0.95rem] leading-relaxed sm:mb-8 sm:text-base text-graphite/85">This is not every property in Ghana. We list places we have details for and add more as they are checked. If you don&apos;t see what you need, ask us to find it.</p>
          <Listings action="/stays" searchParams={q} />
        </div>
      </section>
      <section aria-labelledby="regions" className="bg-white section">
        <div className="container-st">
          <h2 id="regions" className="h-section text-midnight">Browse all 16 regions</h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:mt-10 lg:grid-cols-4">
            {regions.map((r) => <PhotoCard key={r.slug} href={`/stays/${r.slug}`} src={r.image_src} alt={r.image_alt} title={r.name} kicker={r.stays ? plural(r.stays, "place") : "On request"} text={r.blurb} className="max-sm:min-h-[11.5rem]!" sizes="(min-width:1024px) 25vw, 50vw" />)}
          </div>
        </div>
      </section>
    </>
  );
}
