import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BedDouble, Plane, type LucideIcon } from "lucide-react";
import { apartmentPlaces, collections, routeImages } from "@/lib/content";
import { photos, type Photo } from "@/lib/photos";
import { findProperties, getDestinations, getRoutes, getTestimonials, getVehicles } from "@/lib/server/catalog";
import { Statement } from "@/components/home/Statement";
import { Hero } from "@/components/home/Hero";
import { BookingSearch } from "@/components/booking/BookingSearch";
import { PhotoCard } from "@/components/page/DestinationCard";
import { RouteStory } from "@/components/page/RouteStory";
import { PlaceStrip } from "@/components/home/PlaceStrip";
import { TransferCard } from "@/components/home/TransferCard";
import { AdinkraField } from "@/components/ui/Adinkra";
import { CtaBand } from "@/components/page/CtaBand";
import { PropertyGrid } from "@/components/stays/PropertyCard";
import { Weave } from "@/components/ui/Weave";
import { buttonClass } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [destinations, routes, hotels, knust, vehicles, testimonials] = await Promise.all([
    getDestinations(), getRoutes(), findProperties({ category: "hotel", featured: true, limit: 6 }), findProperties({ category: "apartment", collection: "near-knust", limit: 3 }), getVehicles(), getTestimonials(),
  ]);
  const featured = destinations.filter((d) => d.featured);
  const weekend = ["aburi", "ada", "akosombo", "elmina"].map((s) => destinations.find((d) => d.slug === s)).filter((d) => !!d);

  // The large first card fills two rows; the last one stretches so the grid ends without a gap.
  const lastSpan = ["", "sm:col-span-2 lg:col-span-4", "lg:col-span-3", "sm:col-span-2"][(featured.length - 1) % 4];
  const rail = ["cape-coast", "kumasi", "accra", "mole", "akosombo", "elmina"].flatMap((s) => destinations.find((d) => d.slug === s) ?? []);

  return (
    <>
      <Hero rail={rail} />
      <section aria-label="Search and book" className="relative z-20 flow-root bg-ivory">
        <div className="container-st -mt-18 sm:-mt-36"><BookingSearch /></div>
      </section>

      {/* Four services, each with its own treatment */}
      <section aria-labelledby="services" className="bg-ivory section">
        <div className="container-st">
          <h2 id="services" className="max-w-3xl h-section text-midnight">Four services, one team, all of Ghana.</h2>
          <div className="mt-5 grid gap-3.5 sm:mt-8 sm:gap-5 lg:mt-12 lg:grid-cols-12">
            <ServiceLead icon={Plane} photo={photos.passionAir} title="Flight Booking Assistance" text="Tell us your route and dates. We check the airlines' current schedules and fares and reply with real options." href="/flights" action="Domestic flights" className="lg:col-span-7" />
            <Link href="/hotels" data-motion="rise" className="group grid grid-cols-[2fr_3fr] overflow-hidden rounded-[1.1rem] bg-white ring-1 ring-mist lg:col-span-5 lg:grid-cols-1 lg:grid-rows-[1fr_auto]">
              <span className="relative block lg:min-h-56"><Image src={photos.resortDeck.src} alt={photos.resortDeck.alt} fill sizes="(min-width:1024px) 40vw, 40vw" className="object-cover" /></span>
              <span className="block p-4 sm:p-7"><ServiceText icon={BedDouble} title="Hotel Reservations" text="Compare hotels by city, facilities and category, then ask us to reserve your dates." action="Explore hotels" /></span>
            </Link>
            <div data-motion="rise" data-glow className="relative overflow-hidden rounded-[1.1rem] bg-navy text-white lg:col-span-12">
              <AdinkraField name="aban" className="text-gold" />
              <Weave className="relative" />
              <div className="relative flex flex-col gap-4 px-5 pb-5 pt-5 sm:flex-row sm:items-end sm:pb-7 sm:justify-between sm:px-8 sm:pt-10">
                <h3 className="font-display text-[1.75rem] leading-none sm:text-5xl lg:text-6xl">Apartment Reservations</h3>
                <Link href="/apartments" className={buttonClass("gold", "md", "self-start whitespace-nowrap sm:self-auto")}>Find an apartment <ArrowRight className="size-4" /></Link>
              </div>
              <PlaceStrip places={apartmentPlaces.map(({ query, ...p }) => ({ ...p, href: `/apartments/browse?${query}` }))} />
            </div>
            <div className="lg:col-span-12">{vehicles.length > 0 && <TransferCard seats={Math.max(...vehicles.map((v) => v.capacity))} />}</div>
          </div>
        </div>
      </section>

      <Statement />

      <section aria-labelledby="featured" className="bg-white section">
        <div className="container-st">
          <Head id="featured" title="Where to go in Ghana" href="/destinations" link="All destinations" />
          <div className="swipe mt-5 [--card:66%] lg:mt-10 lg:grid lg:grid-cols-4 lg:gap-5">
            {featured.map((d, i) => <PhotoCard key={d.slug} href={`/destinations/${d.slug}`} src={d.image_src} alt={d.image_alt} title={d.name} kicker={d.region} text={i === 0 ? d.descriptor : undefined} className={i === 0 ? "sm:col-span-2 sm:row-span-2 lg:min-h-[39rem]" : i === featured.length - 1 ? lastSpan : ""} sizes={i === 0 ? "(min-width:1024px) 50vw, 66vw" : undefined} />)}
          </div>
        </div>
      </section>

      <RouteStory title="Popular domestic routes" routes={routes} windows={routes.filter((r) => r.popular)} images={routeImages(destinations)}>
        <p className="mt-2 text-[0.95rem] text-white/80 sm:mt-4 sm:text-base">International flights are currently unavailable. <Link href="/flights/international" className="font-semibold text-gold-warm underline underline-offset-4">Why?</Link></p>
      </RouteStory>

      {hotels.length > 0 && (
        <section aria-labelledby="hotels" className="bg-white section">
          <div className="container-st">
            <Head id="hotels" title="Featured hotels" text="From the Accra shoreline to the edge of Mole. Rates are confirmed with the hotel for your dates." href="/hotels" link="All hotels" />
            <div className="mt-5 lg:mt-10"><PropertyGrid swipe items={hotels} /></div>
          </div>
        </section>
      )}

      <section aria-labelledby="knust" className="relative isolate overflow-hidden bg-midnight section text-white">
        <Image src={photos.knustHall.src} alt="" fill sizes="100vw" className="bg-parallax -z-10 object-cover opacity-25" />
        <div className="container-st">
          <Head id="knust" light title="Apartments near KNUST" text="For visits, graduations, group weekends and everything in between." href="/apartments" link="Stay in Kumasi" />
          <div className="mt-5 lg:mt-10">
            {knust.length ? <PropertyGrid swipe items={knust} /> : (
              <div className="swipe [--card:66%] lg:grid lg:grid-cols-4 lg:gap-5">
                {collections.slice(0, 4).map((c) => <PhotoCard key={c.slug} href={`/apartments/browse?collection=${c.slug}`} src={c.image.src} alt={c.image.alt} title={c.title} text={c.text} />)}
              </div>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="weekend" className="bg-ivory section">
        <div className="container-st">
          <Head id="weekend" title="Good for a weekend" text="Close enough to leave on Friday and be back for Monday." href="/apartments/browse?collection=weekend" link="Weekend apartments" short="Apartments" />
          <ul className="mt-4 grid gap-x-4 min-[360px]:grid-cols-2 sm:mt-10 sm:grid-cols-1 sm:divide-y sm:divide-midnight/10 sm:border-y sm:border-midnight/10">
            {weekend.map((d) => (
              <li key={d.slug}>
                <Link href={`/destinations/${d.slug}`} className="group grid grid-cols-[4rem_1fr] items-center gap-3 py-2 sm:py-4 sm:grid-cols-[11rem_1fr_1.4fr_auto] sm:gap-8">
                  <span data-motion="left" className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-mist">{d.image_src && <Image src={d.image_src} alt="" fill sizes="180px" className="object-cover transition-transform duration-700 group-hover:scale-105" />}</span>
                  <span><span className="block font-display text-lg leading-tight text-midnight sm:text-3xl">{d.name}</span><span className="block text-[0.82rem] leading-tight text-graphite/75 sm:text-sm">{d.region}</span></span>
                  <span className="hidden text-graphite/80 sm:block">{d.descriptor}</span>
                  <ArrowRight className="hidden size-5 text-midnight transition-transform group-hover:translate-x-1 sm:block" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section aria-labelledby="testimonials" className="bg-white section">
          <div className="container-st">
            <h2 id="testimonials" className="h-section text-midnight">What customers say</h2>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {testimonials.map((t) => (
                <figure key={t.id} data-motion="rise" className="border-t-2 border-gold pt-6"><blockquote className="text-lg leading-relaxed text-midnight">{t.body}</blockquote><figcaption className="mt-4 text-graphite/75">{t.author}{t.source && `, ${t.source}`}</figcaption></figure>
              ))}
            </div>
          </div>
        </section>
      )}
      <CtaBand title="Ready to travel?" text="Send one request for your flight, stay and transfer. You get a booking reference straight away and an answer from our team." label="Make a Reservation" />
    </>
  );
}

function ServiceText({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action: string }) {
  return (
    <>
      <Icon className="size-7 text-midnight" strokeWidth={1.5} />
      <span className="mt-2 block font-display text-[1.4rem] leading-tight text-midnight sm:mt-4 sm:text-3xl">{title}</span>
      <span className="mt-1.5 block text-[0.9rem] leading-snug text-graphite/80 sm:mt-2 sm:text-base sm:leading-relaxed">{text}</span>
      <span className="mt-3 inline-flex items-center gap-2 font-bold text-midnight sm:mt-5 group-hover:underline">{action} <ArrowRight className="size-4" /></span>
    </>
  );
}

function ServiceLead({ icon: Icon, photo, title, text, href, action, className }: { icon: LucideIcon; photo: Photo; title: string; text: string; href: string; action: string; className: string }) {
  return (
    <Link href={href} data-motion="open" className={`group relative flex min-h-60 flex-col sm:min-h-[20rem] lg:min-h-[26rem] justify-end overflow-hidden rounded-[1.1rem] bg-navy text-white ${className}`}>
      <Image src={photo.src} alt={photo.alt} fill sizes="(min-width:1024px) 58vw, 100vw" className="object-cover transition-transform duration-[1.6s] ease-premium group-hover:scale-[1.03]" />
      <span className="absolute inset-0 bg-gradient-to-t from-midnight/95 via-midnight/40 to-transparent max-sm:via-midnight/65" />
      <span className="relative block p-5 sm:p-10">
        <Icon className="size-7 text-gold" strokeWidth={1.5} />
        <span className="mt-2 block font-display text-[1.75rem] leading-tight sm:mt-4 sm:text-5xl">{title}</span>
        <span className="mt-1.5 block max-w-lg text-[0.95rem] leading-snug text-white/90 sm:mt-3 sm:text-base sm:leading-relaxed">{text}</span>
        <span className="mt-3 inline-flex items-center gap-2 font-bold text-gold sm:mt-6 group-hover:underline">{action} <ArrowRight className="size-4" /></span>
      </span>
    </Link>
  );
}

function Head({ id, title, text, href, link, short = "See all", light }: { short?: string; id: string; title: string; text?: string; href: string; link: string; light?: boolean }) {
  return (
    <div className="grid grid-cols-[1fr_auto] items-end gap-x-4">
      <h2 id={id} className={`max-w-2xl h-section ${light ? "text-white" : "text-midnight"}`}>{title}</h2>
      {/* A plain link beside the heading on phones, where a button would take a line of its own. */}
      <Link href={href} className={`-mb-1.5 inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap text-sm font-bold sm:hidden ${light ? "text-gold-warm" : "text-midnight"}`}>{short}<span className="sr-only">: {link}</span> <ArrowRight className="size-4" /></Link>
      <Link href={href} className={buttonClass(light ? "outline-light" : "outline-dark", "md", "max-sm:hidden whitespace-nowrap")}>{link} <ArrowRight className="size-4" /></Link>
      {text && <p className={`col-span-2 mt-1.5 max-w-2xl text-[0.95rem] leading-relaxed sm:mt-4 sm:text-base ${light ? "text-white/85" : "text-graphite/80"}`}>{text}</p>}
    </div>
  );
}
