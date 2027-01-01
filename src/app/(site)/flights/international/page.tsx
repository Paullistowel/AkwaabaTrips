import type { Metadata } from "next";
import Link from "next/link";
import { Ban } from "lucide-react";
import { photos } from "@/lib/photos";
import { PageHero } from "@/components/page/PageHero";
import { buttonClass } from "@/components/ui/Button";

export const metadata: Metadata = { title: "International Flights (Unavailable)", description: "International flight bookings are currently not offered by Akwaaba Trips." };

const regions = ["West Africa", "East and Southern Africa", "Europe", "Middle East", "North America", "Asia"];

export default function InternationalFlightsPage() {
  return (
    <>
      <PageHero symbol="nkyinkyim" title="International flights" photo={photos.departures} crumbs={[{ label: "Flights", href: "/flights" }, { label: "International" }]} />
      <section className="bg-ivory section">
        <div className="container-st grid gap-7 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
          <div>
            <h2 className="h-section text-midnight">International Flight Bookings Currently Unavailable</h2>
            <p className="mt-4 max-w-xl sm:text-lg leading-relaxed text-graphite/85">Akwaaba Trips currently focuses on domestic air travel within Ghana. We don&apos;t search, quote or book international flights, and we can&apos;t accept requests for them.</p>
            <p className="mt-4 max-w-xl leading-relaxed text-graphite/85">Flying into Accra with another agent or airline? We can still arrange your airport transfer, a place to stay and your onward domestic flight.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/flights" className={buttonClass("navy", "lg")}>See domestic flights</Link>
              <Link href="/transfers" className={buttonClass("outline-dark", "lg")}>Arrange an airport pickup</Link>
            </div>
          </div>
          <ul className="divide-y divide-midnight/10 self-start rounded-[1.1rem] bg-white px-4 sm:px-6 ring-1 ring-mist" aria-label="International destinations, all unavailable">
            {regions.map((r) => (
              <li key={r} className="flex items-center justify-between gap-4 py-2.5 text-graphite/75 sm:py-4">
                <span className="font-semibold">{r}</span>
                <span className="inline-flex items-center gap-1.5 text-sm font-bold uppercase"><Ban className="size-4" aria-hidden /> Unavailable</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
