"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { Route } from "@/lib/server/catalog";
import type { Photo } from "@/lib/photos";
import { AdinkraField } from "@/components/ui/Adinkra";
import { RouteMap } from "@/components/page/RouteMap";
import { FlightStatus } from "@/components/page/FlightStatus";

/** Each route is an aeroplane window: the shade lifts on the destination, and pointing at it flies that route on the map. */
export function RouteStory({ title, routes, windows, images, detail, children }: {
  title: string; routes: Route[]; windows: Route[]; images: Record<string, Photo>;
  /** Also show the airlines recorded for each route. */
  detail?: boolean; children?: ReactNode;
}) {
  const [active, setActive] = useState<number | null>(null);
  return (
    <section aria-labelledby="routes" data-glow className="section relative overflow-hidden bg-midnight text-white">
      <AdinkraField name="nkyinkyim" className="text-gold" />
      <div className="container-st relative grid gap-6 lg:grid-cols-[1fr_1.45fr] lg:items-center lg:gap-16">
        <div>
          <h2 id="routes" className="h-section">{title}</h2>
          {children}
          <RouteMap routes={routes} active={active} className="mx-auto mt-4 w-full max-w-62 sm:max-w-sm lg:mt-8 lg:max-w-none" />
        </div>
        <ul onPointerLeave={() => setActive(null)} className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:flex-wrap lg:justify-center lg:gap-x-7 lg:gap-y-8 lg:overflow-visible lg:px-0">
          {windows.map((r) => {
            const photo = images[r.to_airport];
            const body = (
              <>
                <span className="relative block aspect-[3/4] rounded-[42%/34%] bg-gradient-to-b from-white to-mist p-2.5 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9),inset_0_-6px_14px_rgba(6,21,46,0.25)] transition-transform duration-700 ease-premium group-hover:-translate-y-2">
                  <span className="relative block size-full overflow-hidden rounded-[40%/32%] bg-navy shadow-[inset_0_0_0_3px_rgba(6,21,46,0.35)]">
                    {photo && <Image src={photo.src} alt="" fill sizes="(min-width:640px) 16rem, 11rem" className="object-cover transition-transform duration-[1.6s] ease-premium group-hover:scale-110" />}
                    <span className="absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-midnight/35" />
                    <span data-motion="shade" className="absolute inset-0 -translate-y-full bg-gradient-to-b from-mist to-white after:absolute after:bottom-4 after:left-1/2 after:h-1.5 after:w-10 after:-translate-x-1/2 after:rounded-full after:bg-midnight/25" />
                  </span>
                </span>
                <span className="mt-3 block text-center">
                  <span className="block font-display text-xl leading-tight sm:text-2xl group-hover:text-gold-warm"><span className="sr-only">{r.from_city} to </span>{r.to_city}</span>
                  {detail && r.airlines && <span className="mt-1 block text-sm text-white/75">{r.airlines}</span>}
                  <span className="mt-2 block"><FlightStatus value={r.service_status} /></span>
                </span>
              </>
            );
            const on = { onPointerEnter: () => setActive(r.id), onFocus: () => setActive(r.id), onBlur: () => setActive(null) };
            return (
              <li key={r.id} className="w-32 shrink-0 snap-start sm:w-40 lg:w-[calc((100%-3.5rem)/3)] lg:max-w-56">
                {r.service_status === "unavailable" ? <div>{body}</div> : <Link href={`/flights?from=${r.from_airport}&to=${r.to_airport}#search`} className="group block pt-2" {...on}>{body}</Link>}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
