"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Menu, Ticket, X } from "lucide-react";
import { mainNav } from "@/lib/site";
import { Logo } from "@/components/ui/Logo";
import { buttonClass } from "@/components/ui/Button";

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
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

  return (
    <>
      <a href="#main" className="sr-only z-[100] rounded bg-gold px-4 py-2 text-midnight focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        Skip to content
      </a>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background,box-shadow,height] duration-500 ease-premium ${
          scrolled || open
            ? "bg-midnight/92 shadow-[0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md"
            : "bg-gradient-to-b from-midnight/55 to-transparent"
        }`}
      >
        <div className={`container-st flex items-center justify-between transition-[height] duration-500 ${scrolled ? "h-[4.25rem]" : "h-20 lg:h-24"}`}>
          <Logo />

          <nav aria-label="Main" className="hidden xl:block">
            <ul className="flex items-center gap-6">
              {mainNav.map((item) => (
                <li
                  key={item.href}
                  className="relative flex items-center"
                  onMouseEnter={() => item.children && setMenu(item.href)}
                  onMouseLeave={() => setMenu(null)}
                  onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setMenu(null)}
                  onKeyDown={(e) => e.key === "Escape" && setMenu(null)}
                >
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={`relative whitespace-nowrap py-2 text-[0.9rem] font-semibold transition-colors duration-300 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-gold after:transition-transform after:duration-500 after:ease-premium ${
                      isActive(item.href) ? "text-white after:scale-x-100" : "text-white/80 hover:text-white after:scale-x-0 hover:after:scale-x-100"
                    }`}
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
                        className="ml-0.5 inline-flex size-6 items-center justify-center rounded-full text-white/60 hover:text-white"
                      >
                        <ChevronDown className={`size-3.5 transition-transform duration-300 ${menu === item.href ? "rotate-180" : ""}`} />
                      </button>
                      {menu === item.href && (
                        <div className="absolute -left-5 top-full pt-3">
                          <ul className="w-64 rounded-xl bg-white p-2 shadow-[0_30px_60px_-24px_rgba(6,21,46,0.5)] ring-1 ring-mist">
                            {item.children.map((c) => (
                              <li key={c.href}>
                                <Link href={c.href} onClick={() => setMenu(null)} className="flex items-center justify-between gap-3 rounded-lg px-3.5 py-2.5 text-sm font-semibold text-midnight transition hover:bg-ivory">
                                  {c.label}
                                  {c.note && <span className="rounded bg-mist px-1.5 py-0.5 text-[0.68rem] font-semibold text-graphite/75">{c.note}</span>}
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

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/account"
              className="hidden size-10 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white sm:inline-flex"
              aria-label="Track a booking" title="Track a booking"
            >
              <Ticket className="size-[1.15rem]" strokeWidth={1.6} />
            </Link>
            <Link href="/enquire" className={buttonClass("gold", "md", "hidden h-10! whitespace-nowrap sm:inline-flex")}>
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
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-0 z-40 overflow-y-auto bg-midnight pt-24 xl:hidden"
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
