import type { Metadata } from "next";
import { photos } from "@/lib/photos";
import { findProperties, getDestinations } from "@/lib/server/catalog";
import { PageHero } from "@/components/page/PageHero";
import { GroupForm } from "@/components/booking/GroupForm";
import { PropertyGrid } from "@/components/stays/PropertyCard";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Group Getaways and House Parties", description: "Accommodation for house parties, friends, reunions and groups in Kumasi and across Ghana." };

const points = [
  ["Capacity", "How many people sleep over and how many only visit. Owners set limits for both."],
  ["Price", "Events usually have a different rate and a refundable deposit. We send you the full cost in writing."],
  ["Rules", "Music, closing time, parking and cleaning are agreed before you pay, so there are no surprises on the night."],
];

export default async function GroupGetawaysPage() {
  const [destinations, party, group] = await Promise.all([getDestinations(), findProperties({ category: "apartment", collection: "house-party" }), findProperties({ category: "apartment", collection: "group" })]);
  const listed = [...new Map([...party, ...group].map((p) => [p.id, p])).values()];
  return (
    <>
      <PageHero symbol="abusua-pa" title="Group getaways and house parties" text="Birthdays, reunions, hall weeks and weekends with friends, in a place where the owner has said yes." photo={photos.adomi} crumbs={[{ label: "Apartments", href: "/apartments" }, { label: "Group getaways" }]} />
      <section className="bg-ivory section">
        <div className="container-st grid gap-7 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <div>
            <h2 className="h-section text-midnight">Three things we settle first</h2>
            <dl className="mt-4 divide-y sm:mt-8 divide-midnight/10 border-y border-midnight/10">
              {points.map(([t, d]) => <div key={t} data-motion="rise" className="py-3 sm:py-5"><dt className="font-bold text-midnight sm:text-lg">{t}</dt><dd className="mt-0.5 text-[0.95rem] leading-relaxed sm:mt-1.5 sm:text-base text-graphite/85">{d}</dd></div>)}
            </dl>
          </div>
          <GroupForm destinations={destinations.map((d) => ({ slug: d.slug, name: d.name }))} />
        </div>
      </section>
      {listed.length > 0 && <section className="bg-white section"><div className="container-st"><h2 className="mb-5 h-section lg:mb-8 text-midnight">Places suited to groups</h2><PropertyGrid swipe items={listed} /></div></section>}
    </>
  );
}
