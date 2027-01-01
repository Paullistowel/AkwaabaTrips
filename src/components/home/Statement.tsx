"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { photos } from "@/lib/photos";

const places = "Castles on the coast, a royal palace in Kumasi, elephants in Mole.".split(" ");
const promise = "One request takes you there.".split(" ");
const total = places.length + promise.length;

/** A photograph that opens to the full screen while the sentence lights up word by word, both driven by scrolling. With reduced motion, CSS shows the finished state from the first paint. */
export function Statement() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const clipPath = useTransform(scrollYProgress, [0.12, 0.55], ["inset(14% 8% 14% 8% round 24px)", "inset(0% 0% 0% 0% round 0px)"]);
  const scale = useTransform(scrollYProgress, [0.12, 1], [1.25, 1]);
  return (
    <section ref={ref} aria-label="Travel across Ghana" className="relative h-[52svh] bg-ivory lg:h-[170svh] motion-reduce:h-auto!">
      <motion.div style={{ clipPath }} className="sticky top-0 flex h-full items-center justify-center overflow-hidden bg-midnight lg:h-svh motion-reduce:relative motion-reduce:h-[52svh] lg:motion-reduce:h-[70svh] motion-reduce:[clip-path:none]!">
        <motion.div style={{ scale }} className="absolute inset-0 motion-reduce:transform-none!">
          <Image src={photos.capeCoastCastle.src} alt={photos.capeCoastCastle.alt} fill sizes="100vw" className="object-cover object-[72%_center] sm:object-center" />
        </motion.div>
        <div aria-hidden className="absolute inset-0 bg-midnight/60" />
        <p className="relative max-w-5xl px-[12%] text-center font-display text-[clamp(1.75rem,1rem+3.6vw,4.5rem)] leading-[1.12] tracking-[-0.012em] text-white sm:px-10">
          <span className="block [text-wrap:balance]">
            {places.map((w, i) => <Word key={i} progress={scrollYProgress} at={0.45 + (i / total) * 0.42}>{w}</Word>)}
          </span>
          <span className="mt-[0.35em] block text-gold-warm [text-wrap:balance]">
            {promise.map((w, i) => <Word key={i} progress={scrollYProgress} at={0.45 + ((places.length + i) / total) * 0.42}>{w}</Word>)}
          </span>
        </p>
      </motion.div>
    </section>
  );
}

function Word({ children, progress, at }: { children: string; progress: MotionValue<number>; at: number }) {
  const opacity = useTransform(progress, [at, at + 0.06], [0.28, 1]);
  return <><motion.span style={{ opacity }} className="motion-reduce:opacity-100!">{children}</motion.span>{" "}</>;
}
