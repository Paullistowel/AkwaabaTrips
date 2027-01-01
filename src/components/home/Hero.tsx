"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { gh } from "@/lib/photos";
import { buttonClass } from "@/components/ui/Button";

/** Clips from Pexels, credited on /credits. Each one's first frame is its poster, so playback starts without a jump. */
const slides = [
  { clip: "accra", photo: { src: gh("hero-accra"), alt: "Black Star Gate and the sea in Accra, seen from above" }, caption: "Black Star Square, Accra", position: "50% 45%", seconds: 12 },
  { clip: "coast", photo: { src: gh("hero-coast"), alt: "Fishing boat coming ashore on a long beach near Accra" }, caption: "The coast near Accra", position: "35% 50%", seconds: 9 },
];
/** The next clip starts fading in this long before the current one ends. */
const FADE = 1.6;

export type RailItem = { slug: string; name: string; region: string; descriptor: string; image_src: string | null; image_alt: string | null };

const heroButton = "max-sm:h-12! max-sm:px-2! max-sm:text-[0.82rem]! whitespace-nowrap";
const ease = [0.22, 1, 0.36, 1] as const;

export function Hero({ rail }: { rail: RailItem[] }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "18%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "-12%"]);

  // Video is skipped for visitors who asked for less motion or less data; they see the still image.
  const [video, setVideo] = useState<"1080" | "720" | null>(null);
  useEffect(() => {
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    setVideo(reduce || saveData ? null : matchMedia("(min-width: 1024px)").matches ? "1080" : "720");
  }, [reduce]);
  const next = () => setIndex((i) => (i + 1) % slides.length);

  return (
    <section ref={ref} aria-label="Welcome to Akwaaba Trips" className="relative isolate overflow-hidden bg-midnight text-white">
      {/* Background video over its still image */}
      <motion.div style={{ y: imgY }} className="absolute inset-0 -z-10">
        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.6, ease: "easeInOut" }}
          >
            <Image src={slides[index].photo.src} alt={slides[index].photo.alt} fill priority={index === 0} sizes="100vw" className="object-cover" style={{ objectPosition: slides[index].position }} />
            {video && <Clip src={`/video/${slides[index].clip}-${video}.mp4`} position={slides[index].position} paused={paused} onEnding={next} />}
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Navy overlays for legibility */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-midnight/85 via-midnight/40 to-transparent" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-midnight/90 via-midnight/5 to-midnight/30" />

      {/* Oversized ghost wordmark */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 -bottom-[3vw] -z-10 hidden select-none overflow-hidden opacity-60 lg:block">
        <p className="whitespace-nowrap text-center font-display text-[15vw] leading-none text-outline">Fly · Stay · Explore</p>
      </div>

      <motion.div style={{ y: textY }} className="container-st relative grid items-end gap-10 pb-31 pt-24 max-[359px]:pt-22 sm:pb-52 sm:pt-32 lg:min-h-[100svh] lg:gap-12 lg:grid-cols-[1.05fr_1fr] lg:pb-[17rem] lg:pt-36">
        {/* Headline */}
        <div className="max-w-2xl">
          <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease, delay: 0.2 }} className="eyebrow text-gold">
            Fly. Stay. Explore.
          </motion.p>
          <h1 className="mt-3 font-display text-[clamp(2.45rem,1.7rem+3.2vw,5.5rem)] uppercase sm:mt-6 leading-[0.96]">
            {["Your journey.", "Your stay.", "Your experience."].map((line, i) => (
              <span key={line} className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  className={`block ${i === 2 ? "italic text-gold-warm normal-case" : ""}`}
                  initial={{ y: "105%" }}
                  animate={{ y: 0 }}
                  transition={{ duration: 1.1, ease, delay: 0.3 + i * 0.12 }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease, delay: 0.7 }}>
            <p className="mt-7 hidden font-display text-2xl text-white/95 sm:block sm:text-[1.7rem]">Discover a better way to travel.</p>
            <p className="mt-3 max-w-lg text-[0.95rem] leading-relaxed max-[359px]:mt-2 max-[359px]:text-[0.88rem] max-[359px]:leading-snug sm:mt-4 sm:text-[0.98rem] text-white/85">
              From domestic flights to comfortable hotel stays, private apartments and reliable airport transfers, we make travelling across Ghana easier.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-9 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
              <Link href="/flights" className={buttonClass("gold", "lg", heroButton)}>
                Explore Flights
                <ArrowRight className="size-4 max-[389px]:hidden transition-transform duration-500 ease-premium group-hover:translate-x-1" />
              </Link>
              <Link href="/stays" className={buttonClass("outline-light", "lg", heroButton)}>
                <span><span className="max-[359px]:hidden">Find </span>Accommodation</span>
              </Link>
            </div>
          </motion.div>
        </div>

        {/* Destination rail. On phones the same places follow further down the page. */}
        <motion.div initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1.2, ease, delay: 0.55 }} className="hidden min-w-0 sm:block">
          <DestinationRail rail={rail} />
        </motion.div>
      </motion.div>

      {/* Slide controls */}
      <div className="container-st absolute inset-x-0 bottom-[4.5rem] z-10 sm:bottom-[10rem] flex items-center gap-5 lg:bottom-[12.25rem]">
        <div className="flex items-center gap-2" role="group" aria-label="Background videos">
          {slides.map((s, i) => (
            <button
              key={s.caption}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show video ${i + 1}: ${s.caption}`}
              aria-current={i === index}
              className="group relative h-11 w-10"
            >
              <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/25" />
              <span style={i === index ? { transitionDuration: `${s.seconds - FADE}s` } : undefined} className={`absolute left-0 top-1/2 h-px -translate-y-1/2 bg-gold transition-[width] ${i === index ? "w-full ease-linear" : "w-0 duration-300"}`} />
            </button>
          ))}
        </div>
        {video && <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? "Play background video" : "Pause background video"} className="min-h-11 px-1 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-white/80 hover:text-white">
          {paused ? "Play" : "Pause"}
        </button>}
        <span className="hidden text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-white/80 sm:inline">{slides[index].caption}</span>
      </div>
    </section>
  );
}

function Clip({ src, position, paused, onEnding }: { src: string; position: string; paused: boolean; onEnding: () => void }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [showing, setShowing] = useState(false);
  const left = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (paused) { el.pause(); return; }
    // Browsers can refuse autoplay, for example in low power mode. The still image stays in that case.
    const play = () => { if (el.getBoundingClientRect().bottom > 0) el.play().catch(() => {}); };
    play();
    // Don't use data or battery once the hero is scrolled away.
    const watch = new IntersectionObserver(([e]) => (e.isIntersecting ? play() : el.pause()));
    watch.observe(el);
    return () => watch.disconnect();
  }, [paused]);

  return (
    <video
      ref={ref} src={src} muted playsInline preload="auto" aria-hidden tabIndex={-1} disablePictureInPicture
      onPlaying={() => setShowing(true)}
      onTimeUpdate={(e) => {
        const v = e.currentTarget;
        if (!left.current && v.duration - v.currentTime <= FADE) { left.current = true; onEnding(); }
      }}
      className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${showing ? "" : "opacity-0"}`}
      style={{ objectPosition: position }}
    />
  );
}

function DestinationRail({ rail }: { rail: RailItem[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    const card = el.querySelector("a");
    const w = card ? card.getBoundingClientRect().width + 14 : 1;
    setActive(Math.min(rail.length - 1, Math.round(el.scrollLeft / w)));
  };

  const go = (dir: 1 | -1) => {
    const el = scroller.current;
    const card = el?.querySelector("a");
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 14), behavior: "smooth" });
  };

  return (
    <div>
      <div ref={scroller} onScroll={onScroll} className="no-scrollbar -mx-6 flex snap-x snap-mandatory scroll-px-6 gap-3.5 overflow-x-auto px-6 pb-2 lg:scroll-px-0 lg:-mr-10 lg:ml-0 lg:pl-0 lg:pr-10 xl:-mr-[max(2.5rem,calc((100vw-88rem)/2+2.5rem))]">
        {rail.map((d) => (
          <Link
            key={d.slug}
            href={`/destinations/${d.slug}`}
            className="group relative aspect-[3/4.2] w-[56vw] max-w-[15rem] shrink-0 snap-start overflow-hidden rounded-2xl ring-1 ring-white/15 transition duration-700 ease-premium hover:-translate-y-1.5 hover:ring-gold/60 sm:w-[13.5rem]"
          >
            {d.image_src && (
              <Image src={d.image_src} alt={d.image_alt ?? ""} fill sizes="(min-width: 640px) 240px, 56vw" className="object-cover transition-transform duration-[1.4s] ease-premium group-hover:scale-110" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-midnight/95 via-midnight/20 to-transparent" />
            <span className="absolute right-3 top-3 inline-flex size-8 items-center justify-center rounded-full bg-white/10 text-white opacity-0 backdrop-blur transition duration-500 group-hover:opacity-100">
              <ArrowUpRight className="size-4" />
            </span>
            <div className="absolute inset-x-0 bottom-0 p-4">
              <span className="block h-px w-6 bg-gold" />
              <p className="mt-3 text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-white/85">{d.region}</p>
              <p className="mt-1 font-display text-[1.55rem] leading-none">{d.name}</p>
              <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/85">{d.descriptor}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-5 flex items-center gap-4">
        <button type="button" onClick={() => go(-1)} aria-label="Previous destination" className="inline-flex size-11 items-center justify-center rounded-full border border-white/30 transition hover:border-gold hover:text-gold">
          <ChevronLeft className="size-4" />
        </button>
        <button type="button" onClick={() => go(1)} aria-label="Next destination" className="inline-flex size-11 items-center justify-center rounded-full border border-white/30 transition hover:border-gold hover:text-gold">
          <ChevronRight className="size-4" />
        </button>
        <div className="relative h-px flex-1 bg-white/20">
          <motion.span className="absolute inset-y-0 left-0 bg-gold" animate={{ width: `${((active + 1) / rail.length) * 100}%` }} transition={{ duration: 0.6, ease }} />
        </div>
        <span className="font-display text-4xl leading-none tabular-nums" aria-live="polite">
          {String(active + 1).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
