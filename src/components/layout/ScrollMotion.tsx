"use client";

import { useEffect } from "react";

/**
 * Scroll-in motion for the public site. Mark an element with data-motion:
 *   title  headline wiped up from its baseline (applied to every h2 in main)
 *   rise   cards and list rows, staggered when several arrive together
 *   open   photographs that open from the bottom edge while the picture settles
 *
 * Uses the Web Animations API, so nothing is hidden in the HTML: without JavaScript, with
 * reduced motion, or for anything already on screen, content is simply there.
 */
const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
const kinds: Record<string, { frames: Keyframe[]; duration: number }> = {
  title: { duration: 900, frames: [{ clipPath: "inset(0 0 100% 0)", transform: "translateY(0.55em)" }, { clipPath: "inset(-20% -5% -20% -5%)", transform: "none" }] },
  rise: { duration: 800, frames: [{ opacity: 0, transform: "translateY(36px)" }, { opacity: 1, transform: "none" }] },
  open: { duration: 1100, frames: [{ clipPath: "inset(100% 0 0 0 round 1.1rem)" }, { clipPath: "inset(0 0 0 0 round 1.1rem)" }] },
};
const selector = "main [data-motion], main h2";

export function ScrollMotion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new WeakSet<Element>();
    const waiting = new Map<Element, Animation[]>();

    const play = (el: Element, delay: number) => {
      for (const a of waiting.get(el) ?? []) {
        a.effect?.updateTiming({ delay });
        a.play();
        a.onfinish = () => a.cancel(); // leave no styles behind
      }
      waiting.delete(el);
    };
    // Positions are read directly: IntersectionObserver ignores elements hidden by their own clip-path.
    // Everything above the line plays, so nothing is left hidden after a jump down the page.
    const check = () => {
      const line = innerHeight * 0.93;
      [...waiting.keys()].filter((el) => !el.isConnected || el.getBoundingClientRect().top < line).forEach((el, i) => {
        play(el, Number((el as HTMLElement).dataset.delay ?? Math.min(i, 5) * 90));
      });
    };
    let ticking = 0;
    const onScroll = () => {
      ticking ||= requestAnimationFrame(() => {
        ticking = 0;
        check();
      });
    };

    const prepare = () => {
      for (const el of document.querySelectorAll<HTMLElement>(selector)) {
        if (seen.has(el)) continue;
        seen.add(el);
        if (el.getBoundingClientRect().top < innerHeight) continue; // never hide what is already visible
        const kind = kinds[el.dataset.motion ?? "title"];
        if (!kind || (!el.dataset.motion && el.closest("[data-motion]"))) continue;
        const timing = { duration: kind.duration, easing: ease, fill: "both" as const };
        const list = [el.animate(kind.frames, timing)];
        const img = el.dataset.motion === "open" && el.querySelector("img");
        if (img) list.push(img.animate([{ transform: "scale(1.25)" }, { transform: "scale(1)" }], { ...timing, duration: 1500 }));
        list.forEach((a) => a.pause());
        waiting.set(el, list);
      }
      check();
    };

    // New pages and filter results arrive without a full reload.
    let frame = 0;
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(prepare);
    };
    later();
    const mo = new MutationObserver(later);
    mo.observe(document.body, { childList: true, subtree: true });
    const showAll = () => [...waiting.keys()].forEach((el) => { waiting.get(el)!.forEach((a) => a.cancel()); waiting.delete(el); });
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    addEventListener("beforeprint", showAll);
    return () => {
      cancelAnimationFrame(frame);
      mo.disconnect();
      cancelAnimationFrame(ticking);
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      removeEventListener("beforeprint", showAll);
      showAll();
    };
  }, []);
  return null;
}
