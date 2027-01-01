"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { saveConsent, useConsent, type Consent } from "@/lib/consent";
import { buttonClass } from "@/components/ui/Button";

const OPEN = "at:cookie-settings";

export function CookieSettings({ className }: { className?: string }) {
  return <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(OPEN))}>Cookie settings</button>;
}

export function CookieConsent() {
  const consent = useConsent();
  const [reopened, setReopened] = useState(false);
  const box = useRef<HTMLElement>(null);
  const opener = useRef<Element | null>(null);
  const visible = consent === null || (consent !== undefined && reopened);

  useEffect(() => {
    const open = () => { opener.current = document.activeElement; setReopened(true); };
    window.addEventListener(OPEN, open);
    return () => window.removeEventListener(OPEN, open);
  }, []);
  useEffect(() => { if (reopened) box.current?.focus(); }, [reopened]);

  // Tells the chat button how far to move up on small screens.
  useEffect(() => {
    if (!visible || !box.current) return;
    const root = document.documentElement;
    const watch = new ResizeObserver(([e]) => root.style.setProperty("--consent-h", `${Math.ceil(e.borderBoxSize[0].blockSize) + 12}px`));
    watch.observe(box.current);
    return () => { watch.disconnect(); root.style.removeProperty("--consent-h"); };
  }, [visible]);

  if (!visible) return null;
  const choose = (value: Consent) => {
    saveConsent(value);
    setReopened(false);
    if (opener.current instanceof HTMLElement) opener.current.focus();
    opener.current = null;
  };
  return (
    <section ref={box} tabIndex={-1} aria-label="Cookies" className="consent-in fixed inset-x-3 bottom-3 z-40 rounded-xl bg-white p-3.5 text-graphite sm:p-5 shadow-[0_18px_50px_-12px_rgba(6,21,46,0.45)] outline-none ring-1 ring-midnight/10 sm:left-5 sm:right-auto sm:bottom-5 sm:max-w-[25rem]">
      <h2 className="text-base font-bold text-midnight max-sm:sr-only">Cookies on this website</h2>
      <p className="text-[0.82rem] leading-snug sm:mt-1.5 sm:text-sm sm:leading-relaxed">
        One cookie remembers this choice. If you accept, we also keep your assistant chat on this device. No advertising or tracking cookies. <Link href="/legal/cookies" className="font-semibold text-midnight underline underline-offset-2">Details</Link>
      </p>
      {reopened && consent && <p className="mt-2 text-sm">Your current choice: <strong className="text-midnight">{consent === "all" ? "accepted" : "essential only"}</strong></p>}
      <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:mt-4">
        <button type="button" onClick={() => choose("essential")} className={buttonClass("outline-dark", "md", "px-3!")}>Essential only</button>
        <button type="button" onClick={() => choose("all")} className={buttonClass("navy", "md", "px-3!")}>Accept cookies</button>
      </div>
    </section>
  );
}
