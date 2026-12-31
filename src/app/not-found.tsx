import Image from "next/image";
import Link from "next/link";
import { photos } from "@/lib/photos";
import { Adinkra } from "@/components/ui/Adinkra";
import { KenteCloth } from "@/components/ui/Weave";
import { buttonClass } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-midnight text-white">
      <Image src={photos.heroWing.src} alt="" fill sizes="100vw" className="-z-10 object-cover opacity-35" />
      <Adinkra still name="nkyinkyim" className="hero-stamp absolute! right-[8%] top-28 -z-10 size-56 text-gold/15 lg:size-96" />
      <KenteCloth className="absolute! inset-x-0 bottom-0" />
      <div className="container-st">
        <p className="eyebrow text-gold">404 · Off the map</p>
        <h1 className="mt-5 max-w-2xl font-display text-5xl leading-tight sm:text-7xl">This page has taken a different route.</h1>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/" className={buttonClass("gold", "lg")}>Return home</Link>
          <Link href="/destinations" className={buttonClass("outline-light", "lg")}>Explore destinations</Link>
        </div>
      </div>
    </section>
  );
}
