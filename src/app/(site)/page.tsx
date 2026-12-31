import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BedDouble, Building2, Car, Plane, type LucideIcon } from "lucide-react";
import { collections, knustAreas } from "@/lib/content";
import { photos, type Photo } from "@/lib/photos";
import { findProperties, getDestinations, getRoutes, getTestimonials, getVehicles } from "@/lib/server/catalog";
import { Hero } from "@/components/home/Hero";
import { BookingSearch } from "@/components/booking/BookingSearch";
import { PhotoCard } from "@/components/page/DestinationCard";
import { RouteMap } from "@/components/page/RouteMap";
import { RouteList } from "@/components/page/RouteList";
import { CtaBand } from "@/components/page/CtaBand";
import { PropertyGrid } from "@/components/stays/PropertyCard";
import { buttonClass } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [destinations, routes, hotels, knust, vehicles, testimonials] = await Promise.all([
    getDestinations(), getRoutes(), findProperties({ category: "hotel", featured: true, limit: 6 }), findProperties({ category: "apartment", collection: "near-knust", limit: 3 }), getVehicles(), getTestimonials(),
  ]);
  const featured = destinations.filter((d) => d.featured);
  const weekend = ["aburi", "ada", "akosombo", "elmina"].map((s) => destinations.find((d) => d.slug === s)).filter((d) => !!d);

  const rail = ["cape-coast", "kumasi", "accra", "mole", "akosombo", "elmina"].flatMap((s) => destinations.find((d) => d.slug === s) ?? []);

  return (
    <>
      <Hero rail={rail} />
      <section aria-label="Search and book" className="relative z-20 flow-root bg-ivory">
        <div className="container-st -mt-40 sm:-mt-36"><BookingSearch /></div>
      </section>

      {/* Four services, each with its own treatment */}
      <section aria-labelledby="services" className="bg-ivory py-20 lg:py-28">
        <div className="container-st">
          <h2 id="services" className="max-w-3xl font-display text-4xl leading-tight text-midnight sm:text-5xl">Four services, one team, all of Ghana.</h2>
          <div className="mt-12 grid gap-5 lg:grid-cols-12">
            <ServiceLead icon={Plane} photo={photos.passionAir} title="Flight Booking Assistance" text="Tell us your route and dates. We check the airlines' current schedules and fares and reply with real options." href="/flights" action="Domestic flights" className="lg:col-span-7" />
            <Link href="/hotels" data-motion="rise" className="group grid overflow-hidden rounded-[1.1rem] bg-white ring-1 ring-mist lg:col-span-5 lg:grid-rows-[1fr_auto]">
              <span className="relative block min-h-56"><Image src={photos.resortDeck.src} alt={photos.resortDeck.alt} fill sizes="(min-width:1024px) 40vw, 100vw" className="object-cover" /></span>
              <span className="block p-7"><ServiceText icon={BedDouble} title="Hotel Reservations" text="Compare hotels by city, facilities and category, then ask us to reserve your dates." action="Explore hotels" /></span>
            </Link>
            <div data-motion="rise" className="rounded-[1.1rem] bg-navy p-7 text-white sm:p-10 lg:col-span-7">
              <Building2 className="size-7 text-gold" strokeWidth={1.5} />
              <h3 className="mt-5 font-display text-3xl sm:text-4xl">Apartment Reservations</h3>
              <p className="mt-3 max-w-lg leading-relaxed text-white/85">Furnished apartments, Airbnb-style stays and villas, with a focus on the neighbourhoods around KNUST.</p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {knustAreas.map((a) => (
                  <li key={a}><Link href={`/apartments/browse?area=${encodeURIComponent(a)}`} className="inline-flex min-h-10 items-center rounded-full border border-white/25 px-4 text-sm font-semibold hover:border-gold hover:text-gold">{a}</Link></li>
                ))}
              </ul>
              <Link href="/apartments" className={buttonClass("gold", "lg", "mt-8")}>Find an apartment <ArrowRight className="size-4" /></Link>
            </div>
            <Link href="/transfers" data-motion="rise" className="group flex flex-col justify-between overflow-hidden rounded-[1.1rem] bg-gold p-7 text-midnight sm:p-10 lg:col-span-5">
              <span>
                <Car className="size-7" strokeWidth={1.5} />
                <span className="mt-5 block font-display text-3xl sm:text-4xl">Airport Transfers</span>
                <span className="mt-3 block leading-relaxed">Pickups and drop-offs at every domestic airport, from a sedan for one to a coach for the whole group.</span>
              </span>
              <span className="mt-8 block border-t border-midnight/25 pt-5 text-[0.95rem] font-semibold">{vehicles.map((v) => v.name).join(", ")}</span>
              <span className="mt-5 inline-flex items-center gap-2 font-bold group-hover:underline">Request a transfer <ArrowRight className="size-4" /></span>
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="featured" className="bg-white py-20 lg:py-28">
        <div className="container-st">
          <Head id="featured" title="Where to go in Ghana" href="/destinations" link="All destinations" />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((d, i) => <PhotoCard key={d.slug} href={`/destinations/${d.slug}`} src={d.image_src} alt={d.image_alt} title={d.name} kicker={d.region} text={i === 0 ? d.descriptor : undefined} className={i === 0 ? "sm:col-span-2 sm:row-span-2 lg:min-h-[39rem]" : ""} sizes={i === 0 ? "(min-width:1024px) 50vw, 100vw" : undefined} />)}
          </div>
        </div>
      </section>

      <section aria-labelledby="routes" className="bg-ivory py-20 lg:py-28">
        <div className="container-st grid gap-10 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
          <div>
            <h2 id="routes" className="font-display text-4xl leading-tight text-midnight sm:text-5xl">Popular domestic routes</h2>
            <p className="mt-5 max-w-md leading-relaxed text-graphite/80">Choose a route to start an enquiry. Routes marked &ldquo;confirm with us&rdquo; depend on the airline&apos;s current timetable.</p>
            <p className="mt-5 max-w-md rounded-xl bg-mist px-5 py-4 text-[0.95rem] text-midnight"><strong>International flights:</strong> currently unavailable. <Link href="/flights/international" className="underline underline-offset-2">Why?</Link></p>
            <RouteMap routes={routes} className="mt-10 w-full max-w-md" />
          </div>
          <RouteList routes={routes.filter((r) => r.popular)} />
        </div>
      </section>

      {hotels.length > 0 && (
        <section aria-labelledby="hotels" className="bg-white py-20 lg:py-28">
          <div className="container-st">
            <Head id="hotels" title="Featured hotels" text="From the Accra shoreline to the edge of Mole. Rates are confirmed with the hotel for your dates." href="/hotels" link="All hotels" />
            <div className="mt-10"><PropertyGrid items={hotels} /></div>
          </div>
        </section>
      )}

      <section aria-labelledby="knust" className="relative isolate overflow-hidden bg-midnight py-20 text-white lg:py-28">
        <Image src={photos.knustHall.src} alt="" fill sizes="100vw" className="-z-10 object-cover opacity-25" />
        <div className="container-st">
          <Head id="knust" light title="Apartments near KNUST" text="For visits, graduations, group weekends and everything in between." href="/apartments" link="Stay in Kumasi" />
          <div className="mt-10">
            {knust.length ? <PropertyGrid items={knust} /> : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {collections.slice(0, 4).map((c) => <PhotoCard key={c.slug} href={`/apartments/browse?collection=${c.slug}`} src={c.image.src} alt={c.image.alt} title={c.title} text={c.text} />)}
              </div>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="weekend" className="bg-ivory py-20 lg:py-28">
        <div className="container-st">
          <Head id="weekend" title="Good for a weekend" text="Close enough to leave on Friday and be back for Monday." href="/apartments/browse?collection=weekend" link="Weekend apartments" />
          <ul className="mt-10 divide-y divide-midnight/10 border-y border-midnight/10">
            {weekend.map((d) => (
              <li key={d.slug} data-motion="rise">
                <Link href={`/destinations/${d.slug}`} className="group grid grid-cols-[6rem_1fr] items-center gap-5 py-4 sm:grid-cols-[11rem_1fr_1.4fr_auto] sm:gap-8">
                  <span className="relative block aspect-[4/3] overflow-hidden rounded-xl bg-mist">{d.image_src && <Image src={d.image_src} alt="" fill sizes="180px" className="object-cover transition-transform duration-700 group-hover:scale-105" />}</span>
                  <span><span className="block font-display text-2xl text-midnight sm:text-3xl">{d.name}</span><span className="text-sm text-graphite/75">{d.region}</span></span>
                  <span className="hidden text-graphite/80 sm:block">{d.descriptor}</span>
                  <ArrowRight className="hidden size-5 text-midnight transition-transform group-hover:translate-x-1 sm:block" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {testimonials.length > 0 && (
        <section aria-labelledby="testimonials" className="bg-white py-20 lg:py-28">
          <div className="container-st">
            <h2 id="testimonials" className="font-display text-4xl text-midnight sm:text-5xl">What customers say</h2>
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
      <span className="mt-4 block font-display text-3xl text-midnight">{title}</span>
      <span className="mt-2 block leading-relaxed text-graphite/80">{text}</span>
      <span className="mt-5 inline-flex items-center gap-2 font-bold text-midnight group-hover:underline">{action} <ArrowRight className="size-4" /></span>
    </>
  );
}

function ServiceLead({ icon: Icon, photo, title, text, href, action, className }: { icon: LucideIcon; photo: Photo; title: string; text: string; href: string; action: string; className: string }) {
  return (
    <Link href={href} data-motion="open" className={`group relative flex min-h-[26rem] flex-col justify-end overflow-hidden rounded-[1.1rem] bg-navy text-white ${className}`}>
      <Image src={photo.src} alt={photo.alt} fill sizes="(min-width:1024px) 58vw, 100vw" className="object-cover transition-transform duration-[1.6s] ease-premium group-hover:scale-[1.03]" />
      <span className="absolute inset-0 bg-gradient-to-t from-midnight/95 via-midnight/40 to-transparent" />
      <span className="relative block p-7 sm:p-10">
        <Icon className="size-7 text-gold" strokeWidth={1.5} />
        <span className="mt-4 block font-display text-3xl sm:text-5xl">{title}</span>
        <span className="mt-3 block max-w-lg leading-relaxed text-white/90">{text}</span>
        <span className="mt-6 inline-flex items-center gap-2 font-bold text-gold group-hover:underline">{action} <ArrowRight className="size-4" /></span>
      </span>
    </Link>
  );
}

function Head({ id, title, text, href, link, light }: { id: string; title: string; text?: string; href: string; link: string; light?: boolean }) {
  return (
    <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <h2 id={id} className={`font-display text-4xl leading-tight sm:text-5xl ${light ? "text-white" : "text-midnight"}`}>{title}</h2>
        {text && <p className={`mt-4 leading-relaxed ${light ? "text-white/85" : "text-graphite/80"}`}>{text}</p>}
      </div>
      <Link href={href} className={buttonClass(light ? "outline-light" : "outline-dark", "md", "self-start whitespace-nowrap md:self-auto")}>{link} <ArrowRight className="size-4" /></Link>
    </div>
  );
}
