import type { Metadata } from "next";
import { photos } from "@/lib/photos";
import { PageHero } from "@/components/page/PageHero";
import { TrackForm } from "@/components/booking/TrackForm";

export const metadata: Metadata = { title: "Track a Booking", robots: { index: false } };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
  const { ref } = await searchParams;
  return (
    <>
      <PageHero title="Track a booking" text="Enter your booking reference and the email address you used." photo={photos.heroWing} crumbs={[{ label: "Track a booking" }]} />
      <section className="bg-ivory py-16 lg:py-24"><div className="container-st max-w-3xl!"><TrackForm reference={typeof ref === "string" ? ref.slice(0, 30) : ""} /></div></section>
    </>
  );
}
