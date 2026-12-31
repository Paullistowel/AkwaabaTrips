"use client";

import { useEffect, useRef } from "react";

const LINES = 16;
const FRAME = 1000 / 30;

/** Slow sea swell drawn as fine lines. Decorative: still with reduced motion, and paused off screen. */
export function WaveField({ tone = "gold", className = "" }: { tone?: "gold" | "dark"; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const [rgb, strength] = tone === "gold" ? ["233 185 75", 0.5] : ["10 32 66", 0.16];
    let w = 0, h = 0, frame = 0, last = 0, time = 8;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < LINES; i++) {
        const depth = i / (LINES - 1); // 0 at the horizon, 1 nearest
        const base = h * (0.2 + 0.72 * depth ** 1.25);
        const swell = h * (0.025 + 0.085 * depth);
        ctx.beginPath();
        for (let x = 0; x <= w + 12; x += 12) {
          const u = x / 420;
          const y = base + swell * (Math.sin(u * 1.7 + time * 0.55 + i * 0.42) * 0.6 + Math.sin(u * 3.1 - time * 0.38 + i * 0.9) * 0.28 + Math.sin(u * 0.6 + time * 0.2) * 0.5);
          if (x) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.strokeStyle = `rgb(${rgb} / ${(strength * (0.25 + 0.75 * depth)).toFixed(3)})`;
        ctx.lineWidth = 0.7 + depth * 0.7;
        ctx.stroke();
      }
    };
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < FRAME) return;
      time += Math.min(now - last, 100) / 1000;
      last = now;
      draw();
    };
    const size = new ResizeObserver(() => {
      const scale = Math.min(devicePixelRatio, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * scale;
      canvas.height = h * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      draw();
    });
    size.observe(canvas);
    const view = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frame);
      if (e.isIntersecting && !still) frame = requestAnimationFrame(tick);
    });
    view.observe(canvas);
    return () => { cancelAnimationFrame(frame); size.disconnect(); view.disconnect(); };
  }, [tone]);
  // The wrapper takes the size: a canvas keeps its own proportions when stretched by insets.
  return <div aria-hidden className={`pointer-events-none absolute ${className}`}><canvas ref={ref} className="block size-full" /></div>;
}
