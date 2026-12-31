import Image from "next/image";
import Link from "next/link";

/** Photographic link card for destinations, regions and collections. */
export function PhotoCard({ href, src, alt, title, kicker, text, className = "", sizes = "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" }: {
  href: string; src: string | null; alt?: string | null; title: string; kicker?: string; text?: string; className?: string; sizes?: string;
}) {
  return (
    <Link href={href} data-motion="open" className={`group relative flex min-h-[19rem] flex-col justify-end overflow-hidden rounded-[1.1rem] bg-navy ${className}`}>
      {src && <Image src={src} alt={alt ?? ""} fill sizes={sizes} className="object-cover transition-transform duration-[1.6s] ease-premium group-hover:scale-105" />}
      <div className="absolute inset-0 bg-gradient-to-t from-midnight/95 via-midnight/35 to-transparent" />
      <div className="relative p-5 text-white sm:p-6">
        {kicker && <p className="text-sm font-semibold text-gold-warm">{kicker}</p>}
        <h3 className="mt-1 font-display text-3xl leading-none group-hover:underline group-hover:decoration-gold group-hover:decoration-2 group-hover:underline-offset-4">{title}</h3>
        {text && <p className="mt-2.5 max-w-sm text-[0.95rem] leading-relaxed text-white/85">{text}</p>}
      </div>
    </Link>
  );
}
