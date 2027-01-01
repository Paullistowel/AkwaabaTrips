import type { Metadata } from "next";
import { photos } from "@/lib/photos";
import { getDestinations } from "@/lib/server/catalog";
import { PageHero } from "@/components/page/PageHero";
import { PhotoCard } from "@/components/page/DestinationCard";
import { CtaBand } from "@/components/page/CtaBand";

export const metadata: Metadata = { title: "Destinations in Ghana", description: "Places to visit in Ghana, from Accra and Kumasi to Mole, Wli and Paga." };
export const dynamic = "force-dynamic";

export default async function DestinationsPage() {
  const list = await getDestinations();
  // Just enough double-width cards to fill every row in both the two and three column grids.
  const wides = (6 - (list.length % 6)) % 6;
  const step = Math.max(1, Math.floor(list.length / (wides + 1)));
  const wide = (i: number) => i % step === 0 && i / step < wides;
  return (
    <>
      <PageHero title="Destinations in Ghana" text="From the Atlantic castles to the elephants of Mole. Each guide links to flights, places to stay and transfers." photo={photos.kakum} crumbs={[{ label: "Destinations" }]} />
      <section className="bg-ivory section"><div className="container-st grid grid-flow-dense grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
        {list.map((d, i) => <PhotoCard key={d.slug} href={`/destinations/${d.slug}`} src={d.image_src} alt={d.image_alt} title={d.name} kicker={d.region} text={d.descriptor} className={`max-sm:min-h-[11.5rem]! lg:min-h-[24rem] ${wide(i) ? "sm:col-span-2" : ""} ${list.length % 2 && i === list.length - 1 ? "max-sm:col-span-2" : ""}`} sizes={wide(i) ? "(min-width:1024px) 66vw, 100vw" : "(min-width:1024px) 33vw, 50vw"} />)}
      </div></section>
      <CtaBand title="Going somewhere else in Ghana?" text="Tell us where. We'll look at the best route and the places to stay." href="/enquire?service=general" label="Ask our team" />
    </>
  );
}
