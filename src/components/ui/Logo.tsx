import Link from "next/link";

/** Akwaaba Trips wordmark: a compass-star monogram with a serif wordmark. */
export function Logo({ tone = "light" }: { tone?: "light" | "dark" }) {
  const text = tone === "light" ? "text-white" : "text-midnight";
  return (
    <Link href="/" className={`group inline-flex items-center gap-3 ${text}`} aria-label="Akwaaba Trips, home">
      <svg viewBox="0 0 40 40" className="size-9 shrink-0" aria-hidden>
        <circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" strokeOpacity=".35" />
        <path d="M20 4 L23 17 L36 20 L23 23 L20 36 L17 23 L4 20 L17 17 Z" fill="#E9B94B" className="origin-center transition-transform duration-700 ease-premium group-hover:rotate-45" />
        <circle cx="20" cy="20" r="2.4" fill="#06152E" />
      </svg>
      <span className="leading-none">
        <span className="block font-display text-[1.35rem] tracking-[0.01em]">Akwaaba</span>
        <span className="mt-1 block text-[0.6rem] font-bold uppercase tracking-[0.42em] opacity-70">Trips</span>
      </span>
    </Link>
  );
}
