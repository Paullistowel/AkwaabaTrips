import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { photos } from "@/lib/photos";
import { getDestinations, getRegions } from "@/lib/server/catalog";
import { PageHero } from "@/components/page/PageHero";
import { PhotoCard } from "@/components/page/DestinationCard";
import { Listings, type ListingQuery } from "@/components/stays/Listings";

type Props = { params: Promise<{ region: string }>; searchParams: Promise<ListingQuery> };
const find = async (slug: string) => (await getRegions()).find((r) => r.slug === slug);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await find((await params).region);
  return r ? { title: `Stays in ${r.name}`, description: r.blurb } : {};
}

export default async function RegionPage({ params, searchParams }: Props) {
  const { region } = await params;
  const [r, destinations, q] = await Promise.all([find(region), getDestinations(), searchParams]);
  if (!r) notFound();
  const local = destinations.filter((d) => d.region_slug === r.slug);
  return (
    <>
      <PageHero symbol="aban" eyebrow={`Regional capital: ${r.capital}`} title={r.name} text={r.blurb} photo={r.image_src ? { src: r.image_src, alt: r.image_alt ?? r.name } : photos.accraAerial} crumbs={[{ label: "Stays", href: "/stays" }, { label: r.name }]} />
      <section className="bg-ivory section-tight"><div className="container-st"><Listings action={`/stays/${r.slug}`} searchParams={{ ...q, region: r.slug }} /></div></section>
      {local.length > 0 && (
        <section className="bg-white section">
          <div className="container-st">
            <h2 className="h-section text-midnight">Destinations in {r.name}</h2>
            <div className="swipe mt-5 [--card:66%] lg:mt-8 lg:grid lg:grid-cols-3 lg:gap-5">{local.map((d, i) => <PhotoCard key={d.slug} href={`/destinations/${d.slug}`} src={d.image_src} alt={d.image_alt} title={d.name} text={d.descriptor} className={i === local.length - 1 ? `${local.length % 2 ? "sm:col-span-2" : ""} ${["lg:col-span-1", "lg:col-span-3", "lg:col-span-2"][local.length % 3]}` : ""} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
