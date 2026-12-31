import type { Metadata } from "next";
import { photos } from "@/lib/photos";
import { getDestination } from "@/lib/server/catalog";
import { PageHero } from "@/components/page/PageHero";
import { Listings, type ListingQuery } from "@/components/stays/Listings";
import { Steps, enquirySteps } from "@/components/page/Steps";

export const metadata: Metadata = { title: "Hotels in Ghana", description: "Find and reserve hotels across Ghana: Accra, Kumasi, Cape Coast, Takoradi, Tamale, Akosombo and more." };

export default async function HotelsPage({ searchParams }: { searchParams: Promise<ListingQuery> }) {
  const q = await searchParams;
  const city = typeof q.city === "string" ? await getDestination(q.city) : null;
  return (
    <>
      <PageHero symbol="aban"
        title={city ? `Hotels in ${city.name}` : "Hotels across Ghana"}
        text="Browse by city, facilities and category. We confirm the rate and availability with the hotel before you commit."
        photo={city?.image_src ? { src: city.image_src, alt: city.image_alt ?? city.name } : photos.resortDeck}
        crumbs={city ? [{ label: "Hotels", href: "/hotels" }, { label: city.name }] : [{ label: "Hotels" }]}
      />
      <section className="bg-ivory py-12 lg:py-16"><div className="container-st"><Listings category="hotel" action="/hotels" searchParams={q} /></div></section>
      <Steps title="How a hotel reservation works" steps={enquirySteps("stay")} />
    </>
  );
}
