"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Menu, Ticket, X } from "lucide-react";
import { mainNav } from "@/lib/site";
import { Logo } from "@/components/ui/Logo";
import { buttonClass } from "@/components/ui/Button";
import { LiquidGlass } from "@/components/layout/LiquidGlass";

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const [near, setNear] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu on navigation.
  useEffect(() => {
    setOpen(false);
    setMenu(null);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`));

  // These pages start on a pale background, where a transparent header is unreadable.
  const solid = scrolled || open || pathname.startsWith("/legal/") || pathname === "/credits";

  return (
    <>
      <a href="#main" className="sr-only z-[100] rounded bg-gold px-4 py-2 text-midnight focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <header className="fixed inset-x-0 top-0 z-50 pt-2.5 lg:pt-4">
        {/* The glass is a sibling of the menus, so that they can blur the page as well. */}
        <div className="container-st">
          <div className="relative -mx-2 flex h-15 items-center justify-between pl-4 pr-2 sm:mx-0 sm:pl-5 lg:h-17 lg:pl-6 lg:pr-3.5">
          <LiquidGlass deep={solid} />
          <div className="relative flex"><Logo /></div>

          <nav aria-label="Main" className="relative hidden xl:block">
            <ul className="flex items-center" onMouseLeave={() => setNear(null)}>
              {mainNav.map((item) => (
                <li
                  key={item.href}
                  className="relative flex h-11 items-center px-3"
                  onMouseEnter={() => { setNear(item.href); if (item.children) setMenu(item.href); }}
                  onMouseLeave={() => setMenu(null)}
                  onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setMenu(null)}
                  onKeyDown={(e) => e.key === "Escape" && setMenu(null)}
                >
                  {(near ?? mainNav.find((n) => isActive(n.href))?.href) === item.href && (
                    <motion.span aria-hidden layoutId="droplet" className="droplet absolute inset-0 rounded-full" transition={{ type: "spring", stiffness: 320, damping: 26, mass: 0.9 }} />
                  )}
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`relative whitespace-nowrap py-2 text-[0.9rem] font-semibold transition-colors duration-300 ${isActive(item.href) ? "text-gold-warm" : "text-white"}`}
                  >
                    {item.label}
                  </Link>
                  {item.children && (
                    <>
                      <button
                        type="button"
                        aria-label={`${item.label} menu`}
                        aria-expanded={menu === item.href}
                        onClick={() => setMenu(menu === item.href ? null : item.href)}
                        className="relative -mr-1 ml-0.5 inline-flex size-6 items-center justify-center rounded-full text-white/80 hover:text-white"
                      >
                        <ChevronDown className={`size-3.5 transition-transform duration-300 ${menu === item.href ? "rotate-180" : ""}`} />
                      </button>
                      {menu === item.href && (
                        <div className="absolute -left-2 top-full pt-4">
                          <ul className="liquid liquid-menu w-68 rounded-[1.4rem] p-2">
                            {item.children.map((c) => (
                              <li key={c.href}>
                                <Link href={c.href} onClick={() => setMenu(null)} className="flex items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/12">
                                  {c.label}
                                  {c.note && <span className="rounded-full bg-white/12 px-2 py-0.5 text-[0.7rem] font-semibold text-white/85">{c.note}</span>}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </>
                  )}
                </li>
              ))}
            </ul>
          </nav>

          <div className="relative flex items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/account"
              className="hidden size-10 items-center justify-center rounded-full text-white transition hover:bg-white/12 sm:inline-flex"
              aria-label="Track a booking" title="Track a booking"
            >
              <Ticket className="size-[1.15rem]" strokeWidth={1.6} />
            </Link>
            <Link href="/enquire" className={buttonClass("gold", "md", "h-10! whitespace-nowrap max-[359px]:px-3! max-[359px]:text-xs!")}>
              Book Now
            </Link>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="inline-flex size-11 items-center justify-center rounded-full text-white transition hover:bg-white/10 xl:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X className="size-6" strokeWidth={1.5} /> : <Menu className="size-6" strokeWidth={1.5} />}
            </button>
          </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 z-40 overflow-y-auto bg-midnight/88 pt-24 backdrop-blur-2xl xl:hidden"
            initial={reduce ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="container-st flex min-h-full flex-col pb-10">
              <nav aria-label="Mobile">
                <ul className="divide-y divide-white/8 border-y border-white/8">
                  {mainNav.map((item, i) => (
                    <motion.li
                      key={item.href}
                      className="py-3.5"
                      initial={reduce ? false : { opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 + i * 0.04, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        aria-current={isActive(item.href) ? "page" : undefined}
                        className={`block font-display text-[1.8rem] leading-tight transition-colors ${isActive(item.href) ? "text-gold" : "text-white hover:text-gold-warm"}`}
                      >
                        {item.label}
                      </Link>
                      {item.children && (
                        <ul className="mt-1.5 grid gap-x-6 sm:grid-cols-2">
                          {item.children.slice(1).map((c) => (
                            <li key={c.href}>
                              <Link href={c.href} onClick={() => setOpen(false)} className="flex min-h-10 items-center gap-2 text-[0.95rem] text-white/70 hover:text-white">
                                {c.label}
                                {c.note && <span className="rounded bg-white/10 px-1.5 py-0.5 text-[0.68rem]">{c.note}</span>}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </motion.li>
                  ))}
                </ul>
              </nav>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <Link href="/enquire" className={buttonClass("gold", "lg", "w-full")}>
                  Book Now
                </Link>
                <Link href="/account" className={buttonClass("outline-light", "lg", "w-full")}>
                  <Ticket className="size-4" /> Track a booking
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
