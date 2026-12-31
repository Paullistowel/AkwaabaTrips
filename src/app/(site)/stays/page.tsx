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
      <PageHero title="Accommodation across Ghana" text="Hotels, apartments and holiday homes in one directory, organised by region." photo={photos.adomi} crumbs={[{ label: "Stays" }]} />
      <section className="bg-ivory py-12 lg:py-16">
        <div className="container-st">
          <p className="mb-8 max-w-2xl leading-relaxed text-graphite/85">This is not every property in Ghana. We list places we have details for and add more as they are checked. If you don&apos;t see what you need, ask us to find it.</p>
          <Listings action="/stays" searchParams={q} />
        </div>
      </section>
      <section aria-labelledby="regions" className="bg-white py-20 lg:py-24">
        <div className="container-st">
          <h2 id="regions" className="font-display text-4xl text-midnight sm:text-5xl">Browse all 16 regions</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {regions.map((r) => <PhotoCard key={r.slug} href={`/stays/${r.slug}`} src={r.image_src} alt={r.image_alt} title={r.name} kicker={r.stays ? plural(r.stays, "place") : "On request"} text={r.blurb} sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" />)}
          </div>
        </div>
      </section>
    </>
  );
}
