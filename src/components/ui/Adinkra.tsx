import type { CSSProperties } from "react";
import type { AdinkraName } from "@/lib/adinkra";

const mask = (file: string) => ({ "--symbol": `url(/images/adinkra/${file}.svg)` }) as CSSProperties;

/** One symbol, stamped on as it scrolls into view. Takes the text colour. */
export function Adinkra({ name, className = "size-10", still }: { name: AdinkraName; className?: string; still?: boolean }) {
  return <span aria-hidden data-motion={still ? undefined : "stamp"} className={`adinkra inline-block shrink-0 ${className}`} style={mask(name)} />;
}

/** Rows of faint stamps, like printed Adinkra cloth. Inside a [data-glow] panel they light up near the pointer. */
export function AdinkraField({ name, className = "" }: { name: AdinkraName; className?: string }) {
  return <div aria-hidden className={`adinkra-field pointer-events-none absolute inset-0 ${className}`} style={mask(`${name}-cloth`)} />;
}
