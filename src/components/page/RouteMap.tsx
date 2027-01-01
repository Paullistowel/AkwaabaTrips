"use client";

import { useEffect, useRef, useState } from "react";
import dots from "@/lib/ghana-dots.json";
import type { Route } from "@/lib/server/catalog";

/** Airport positions [longitude, latitude]. */
const places: Record<string, [number, number, "left" | "right" | "above" | "below"]> = {
  accra: [-0.167, 5.605, "right"], kumasi: [-1.591, 6.715, "left"], takoradi: [-1.775, 4.896, "below"], sunyani: [-2.329, 7.362, "above"],
  tamale: [-0.863, 9.557, "right"], wa: [-2.508, 10.083, "right"], navrongo: [-1.09, 10.9, "right"], yendi: [-0.01, 9.42, "below"],
};
/** Label offset and alignment for each side. */
const sides = { left: [-14, 6, "end"], right: [14, 6, "start"], above: [0, -15, "middle"], below: [0, 27, "middle"] } as const;
const W = 420, H = 545;
/** Pixels per degree. ghana-dots.json (the country outline, from Natural Earth) uses the same projection. */
const SCALE = 78;
const xy = (slug: string) => {
  const [lng, lat] = places[slug];
  return [Math.round(36 + (lng + 3.26) * SCALE), Math.round(12 + (11.2 - lat) * SCALE)] as const;
};

/** Domestic routes drawn to position on a dark panel. Planes take off when the map scrolls into view, and again for the active route. */
export function RouteMap({ routes, active, className = "" }: { routes: Route[]; active: number | null; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const [run, setRun] = useState(0);
  useEffect(() => {
    let inside = false;
    const io = new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= 0.35 && !inside) { inside = true; setRun((n) => n + 1); }
      if (!e.isIntersecting) inside = false;
    }, { threshold: [0, 0.35] });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, []);

  const shown = routes.filter((r) => r.service_status !== "unavailable" && places[r.from_airport] && places[r.to_airport]);
  const stops = new Map(shown.flatMap((r) => [[r.from_airport, r.from_city], [r.to_airport, r.to_city]] as [string, string][]));
  if (!shown.length) return null;
  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Map of domestic routes: ${shown.map((r) => `${r.from_city} to ${r.to_city}`).join(", ")}`} className={className}>
      <g key={`dots${run}`} className={run ? "route-map-run" : ""} stroke="var(--color-gold)" strokeWidth={4} strokeLinecap="round">
        {dots.map((d, i) => <path key={i} d={d} className="route-dots" style={{ animationDelay: `${i * 0.07}s` }} />)}
      </g>
      <g key={`r${run}`} className={run ? "route-map-run" : ""}>
        {shown.map((r, i) => {
          const [x1, y1] = xy(r.from_airport), [x2, y2] = xy(r.to_airport);
          const bend = 0.18 * (x2 < x1 ? 1 : -1);
          const d = `M${x1} ${y1} Q${Math.round((x1 + x2) / 2 - (y2 - y1) * bend)} ${Math.round((y1 + y2) / 2 + (x2 - x1) * bend)} ${x2} ${y2}`;
          const delay = active === null ? `${i * 0.35}s` : "0s";
          return (
            <g key={`${r.id}${active === r.id}`} fill="none" opacity={active === null || active === r.id ? 1 : 0.25}>
              <path d={d} pathLength={1} stroke="var(--color-gold)" strokeWidth={active === r.id ? 4 : 2.5} strokeLinecap="round" className="route-line" style={{ animationDelay: delay }} />
              <path d="M11 0 L-1 -3 L-6 -10 L-9 -10 L-6 -2.5 L-11 -2 L-13 -5 L-15 -5 L-14 0 L-15 5 L-13 5 L-11 2 L-6 2.5 L-9 10 L-6 10 L-1 3 Z" fill="#fff" className="route-plane" style={{ offsetPath: `path("${d}")`, animationDelay: delay }} />
            </g>
          );
        })}
      </g>
      {[...stops].map(([slug, city]) => {
        const [x, y] = xy(slug);
        const [dx, dy, anchor] = sides[places[slug][2]];
        return (
          <g key={slug}>
            <circle cx={x} cy={y} r={slug === "accra" ? 8 : 5.5} fill="var(--color-gold-warm)" stroke="var(--color-midnight)" strokeWidth={3} />
            <text x={x + dx} y={y + dy} textAnchor={anchor} className="text-[23px] sm:text-[17px]" fontWeight={700} fill="#fff" stroke="var(--color-midnight)" strokeWidth={5} strokeLinejoin="round" paintOrder="stroke">{city}</text>
          </g>
        );
      })}
    </svg>
  );
}
