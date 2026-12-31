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
  return (
    <>
      <PageHero title="Destinations in Ghana" text="From the Atlantic castles to the elephants of Mole. Each guide links to flights, places to stay and transfers." photo={photos.kakum} crumbs={[{ label: "Destinations" }]} />
      <section className="bg-ivory py-16 lg:py-24"><div className="container-st grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((d, i) => <PhotoCard key={d.slug} href={`/destinations/${d.slug}`} src={d.image_src} alt={d.image_alt} title={d.name} kicker={d.region} text={d.descriptor} className={`min-h-[24rem] ${i % 7 === 0 ? "sm:col-span-2" : ""}`} sizes={i % 7 === 0 ? "(min-width:1024px) 66vw, 100vw" : undefined} />)}
      </div></section>
      <CtaBand title="Going somewhere else in Ghana?" text="Tell us where. We'll look at the best route and the places to stay." href="/enquire?service=general" label="Ask our team" />
    </>
  );
}
