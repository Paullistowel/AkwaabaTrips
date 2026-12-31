import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import type { AdinkraName } from "@/lib/adinkra";
import type { Photo } from "@/lib/photos";
import { Adinkra } from "@/components/ui/Adinkra";
import { Weave } from "@/components/ui/Weave";

type Props = {
  eyebrow?: string;
  title: ReactNode;
  text?: ReactNode;
  photo: Photo;
  position?: string;
  /** Adinkra symbol stamped on the photograph. */
  symbol?: AdinkraName;
  crumbs?: { label: string; href?: string }[];
  /** Content (usually a booking panel) that overlaps the bottom edge of the hero. */
  overlap?: ReactNode;
};

/** Words rise into place one after another. */
function Words({ text }: { text: string }) {
  return text.split(" ").map((w, i) => (
    <Fragment key={i}>{i > 0 && " "}<span className="-mb-[0.18em] inline-block overflow-hidden pb-[0.18em] align-top"><span className="word-in inline-block" style={{ animationDelay: `${i * 80}ms` }}>{w}</span></span></Fragment>
  ));
}

export function PageHero({ eyebrow, title, text, photo, position = "50% 50%", symbol = "adinkrahene", crumbs, overlap }: Props) {
  return (
    <>
      <section className={`relative isolate overflow-hidden bg-midnight text-white ${overlap ? "pb-40 sm:pb-44" : "pb-20 lg:pb-28"} pt-32 lg:pt-44`}>
        <Image src={photo.src} alt={photo.alt} fill priority sizes="100vw" className="hero-settle hero-parallax -z-10 object-cover" style={{ objectPosition: position }} />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-midnight/90 via-midnight/55 to-midnight/20" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-midnight/85 via-transparent to-midnight/50" />

        <Adinkra still name={symbol} className="hero-stamp absolute! -right-10 top-24 -z-10 size-52 text-gold-warm/12 sm:text-gold-warm/16 sm:right-[6%] sm:size-72 lg:top-28 lg:size-80" />
        <Weave className="absolute inset-x-0 bottom-0" />

        <div className="container-st">
          {crumbs && (
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex flex-wrap items-center gap-2 text-xs font-medium text-white/80">
                <li><Link href="/" className="hover:text-white">Home</Link></li>
                {crumbs.map((c) => (
                  <li key={c.label} className="flex items-center gap-2">
                    <span aria-hidden>/</span>
                    {c.href ? <Link href={c.href} className="hover:text-white">{c.label}</Link> : <span aria-current="page" className="text-white">{c.label}</span>}
                  </li>
                ))}
              </ol>
            </nav>
          )}
          {eyebrow && <p className="mb-3 text-base font-semibold text-gold-warm">{eyebrow}</p>}
          <h1 className={`${typeof title === "string" ? "" : "hero-in "}max-w-4xl font-display text-[2.7rem] leading-[1.02] tracking-[-0.01em] sm:text-6xl lg:text-7xl`}>{typeof title === "string" ? <Words text={title} /> : title}</h1>
          {text && <p className="hero-in [animation-delay:140ms] mt-6 max-w-xl text-base leading-relaxed text-white/90 sm:text-lg">{text}</p>}
        </div>
      </section>
      {overlap && (
        <div className="relative z-20 flow-root bg-ivory">
          <div className="container-st hero-in -mt-28 [animation-delay:260ms] sm:-mt-32">{overlap}</div>
        </div>
      )}
    </>
  );
}
