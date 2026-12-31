"use client";

import { useEffect, useRef, useState } from "react";

/** Displacement map for a glass slab: neutral in the middle, pulling inwards around a curved rim. */
const lens = (w: number, h: number) => {
  const r = h / 2, rim = 9;
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="x"><stop stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient><linearGradient id="y" x2="0" y2="1"><stop stop-color="#000"/><stop offset="1" stop-color="#0f0"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="${rim * 0.6}"/></filter></defs><rect width="100%" height="100%" fill="url(#x)"/><rect width="100%" height="100%" fill="url(#y)" style="mix-blend-mode:screen"/><rect x="${rim}" y="${rim}" width="${w - rim * 2}" height="${h - rim * 2}" rx="${r - rim}" fill="#808000" filter="url(#b)"/></svg>`)}`;
};

/**
 * The glass behind the site header. Every browser gets the frosted slab and its light; Chromium on
 * a computer also bends the page at the rim, as only it can use an SVG filter on a backdrop.
 */
export function LiquidGlass({ deep }: { deep: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    const el = ref.current!;
    const bar = el.parentElement!;
    const onMove = (e: PointerEvent) => el.style.setProperty("--lx", `${e.clientX - el.getBoundingClientRect().left}px`);
    bar.addEventListener("pointermove", onMove, { passive: true });
    let ro: ResizeObserver | undefined;
    if ("userAgentData" in navigator && matchMedia("(min-width: 1024px) and (pointer: fine)").matches) {
      ro = new ResizeObserver(() => setSize({ w: el.offsetWidth, h: el.offsetHeight }));
      ro.observe(el);
    }
    return () => { bar.removeEventListener("pointermove", onMove); ro?.disconnect(); };
  }, []);

  return (
    <>
      {size && (
        <svg aria-hidden width="0" height="0" className="absolute">
          <filter id="liquid" x="0" y="0" width={size.w} height={size.h} filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feImage href={lens(size.w, size.h)} x="0" y="0" width={size.w} height={size.h} preserveAspectRatio="none" result="lens" />
            <feDisplacementMap in="SourceGraphic" in2="lens" scale="-70" xChannelSelector="R" yChannelSelector="G" />
          </filter>
        </svg>
      )}
      <div ref={ref} aria-hidden className={`liquid pointer-events-none absolute inset-0 rounded-full ${deep ? "liquid-deep" : ""} ${size ? "liquid-bend" : ""}`} />
    </>
  );
}
