import type { Metadata } from "next";
import Link from "next/link";
import { phoneLinks } from "@/lib/site";
import { photos } from "@/lib/photos";
import { PageHero } from "@/components/page/PageHero";
import { TrackForm } from "@/components/booking/TrackForm";

export const metadata: Metadata = { title: "Track a Booking", robots: { index: false } };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  return (
    <>
      <PageHero symbol="boa-me" title="Track a booking" text="Enter your booking reference and the email address you used." photo={photos.heroWing} crumbs={[{ label: "Track a booking" }]} />
      <section className="bg-ivory section"><div className="container-st max-w-3xl!"><TrackForm reference={typeof ref === "string" ? ref.slice(0, 30) : ""} />
        <p className="mt-5 text-center sm:mt-8 leading-relaxed text-graphite/80">Lost your reference? {phoneLinks[0] && <>Call <a href={phoneLinks[0].href} className="font-semibold text-midnight underline underline-offset-4">{phoneLinks[0].label}</a> or </>}<Link href="/contact" className="font-semibold text-midnight underline underline-offset-4">send us a message</Link>.</p>
      </div></section>
    </>
  );
}
