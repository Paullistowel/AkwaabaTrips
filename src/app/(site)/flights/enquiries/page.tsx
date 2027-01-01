import type { Metadata } from "next";
import Link from "next/link";
import { photos } from "@/lib/photos";
import { PageHero } from "@/components/page/PageHero";
import { BookingSearch } from "@/components/booking/BookingSearch";
import { Steps, enquirySteps } from "@/components/page/Steps";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Flight Enquiries", description: "Send a domestic flight enquiry and receive a booking reference." };

export default function FlightEnquiriesPage() {
  return (
    <>
      <PageHero symbol="nkyinkyim" title="Flight enquiries" text="Start an enquiry for any domestic trip. You'll get a booking reference as soon as you send it." photo={photos.tamaleTerminal} crumbs={[{ label: "Flights", href: "/flights" }, { label: "Enquiries" }]} overlap={<BookingSearch only initialTab="flights" />} />
      <Steps title="What happens next" steps={enquirySteps("flight")} />
      <section className="bg-white section-tight">
        <div className="container-st flex flex-wrap gap-x-10 gap-y-3 text-midnight">
          <p>Already sent one? <Link href="/account" className="font-bold underline underline-offset-4">Track it with your reference</Link></p>
          <p>Travelling as a group of ten or more? <Link href="/enquire?service=general" className="font-bold underline underline-offset-4">Send us the details</Link></p>
        </div>
      </section>
    </>
  );
}
