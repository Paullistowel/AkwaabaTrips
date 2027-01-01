"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { useMotionValueEvent, useScroll } from "framer-motion";

export type Place = { title: string; city?: string; href: string; src: string };

/** Tall photographs that open one after another as the page scrolls, or on hover and focus. A swipeable row on small screens. */
export function PlaceStrip({ places }: { places: Place[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [scrolled, setScrolled] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.75", "end 0.35"] });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setScrolled(Math.min(places.length - 1, Math.floor(v * places.length)));
  });
  const open = picked ?? scrolled;
  return (
    <ul ref={ref} onPointerLeave={() => setPicked(null)} className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 pb-5 sm:scroll-px-8 sm:px-8 sm:pb-8 lg:h-[30rem] lg:gap-2 lg:overflow-visible">
      {places.map((p, i) => {
        const on = i === open;
        return (
          <li key={p.href} className={`relative h-52 w-40 shrink-0 sm:h-64 sm:w-48 snap-start transition-[flex-grow] duration-[900ms] ease-premium lg:h-full lg:w-0 lg:shrink lg:basis-0 ${on ? "lg:grow-[7]" : "lg:grow"}`}>
            <Link href={p.href} onPointerEnter={(e) => e.pointerType === "mouse" && setPicked(i)} onFocus={() => setPicked(i)} onBlur={() => setPicked(null)} className="group absolute inset-0 block overflow-hidden rounded-[1.1rem] bg-midnight">
              {/* Fixed width, so the picture is uncovered instead of being stretched. */}
              <span className="absolute inset-y-0 left-1/2 block w-full -translate-x-1/2 lg:w-[46rem]">
                <Image src={p.src} alt="" fill sizes="(min-width:1024px) 46rem, 12rem" className={`object-cover transition duration-[1.4s] ease-premium ${on ? "lg:scale-100" : "lg:scale-110 lg:brightness-[0.6]"}`} />
              </span>
              <span className="absolute inset-0 bg-gradient-to-t from-midnight/90 via-midnight/10 to-transparent" />
              <span className={`absolute inset-x-4 bottom-4 flex items-end justify-between gap-4 transition-opacity duration-500 lg:whitespace-nowrap lg:inset-x-7 lg:bottom-7 ${on ? "lg:opacity-100 lg:delay-300" : "lg:opacity-0"}`}>
                <span>
                  {p.city && <span className="block text-xs font-semibold text-gold-warm sm:text-sm">{p.city}</span>}
                  <span className="block font-display text-xl leading-tight sm:text-2xl text-white lg:text-5xl">{p.title}</span>
                </span>
                <span className="hidden size-12 shrink-0 place-items-center rounded-full bg-gold text-midnight lg:grid"><ArrowRight className="size-5" /></span>
              </span>
              <span aria-hidden className={`absolute bottom-6 left-1/2 hidden -translate-x-1/2 rotate-180 whitespace-nowrap font-display text-xl text-white transition-opacity duration-300 [writing-mode:vertical-rl] lg:block ${on ? "opacity-0" : "opacity-100"}`}>{p.title}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
