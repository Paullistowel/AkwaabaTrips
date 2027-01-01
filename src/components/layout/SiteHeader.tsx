"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Menu, Ticket, X } from "lucide-react";
import { mainNav, whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { Logo } from "@/components/ui/Logo";
import { buttonClass } from "@/components/ui/Button";
import { LiquidGlass } from "@/components/layout/LiquidGlass";

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  /** The part of the phone menu that is unfolded. */
  const [section, setSection] = useState<string | null>(null);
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
    // The page behind can't be reached by keyboard or screen reader while the menu covers it.
    const behind = document.querySelectorAll<HTMLElement>("#main, footer, .chat-button");
    behind.forEach((el) => (el.inert = true));
    // Widening the window to the desktop navigation puts the menu away.
    const wide = matchMedia("(min-width: 1280px)");
    const onWide = () => wide.matches && setOpen(false);
    wide.addEventListener("change", onWide);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      behind.forEach((el) => (el.inert = false));
      wide.removeEventListener("change", onWide);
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
              onClick={() => { setOpen((v) => !v); setSection(mainNav.find((n) => n.children && isActive(n.href))?.href ?? null); }}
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
            className="fixed inset-x-0 top-0 z-[45] flex h-dvh flex-col bg-midnight/92 pt-20 backdrop-blur-2xl lg:pt-24 xl:hidden"
            initial={reduce ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <nav aria-label="Mobile" className="container-st min-h-0 flex-1 overflow-y-auto overscroll-contain pb-3">
              <ul className="divide-y divide-white/10">
                {mainNav.map((item) => {
                  const shown = section === item.href;
                  return (
                    <li key={item.href}>
                      <div className="flex items-center">
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          aria-current={isActive(item.href) ? "page" : undefined}
                          className={`flex min-h-13 flex-1 items-center font-display text-[1.4rem] leading-tight transition-colors ${isActive(item.href) ? "text-gold" : "text-white hover:text-gold-warm"}`}
                        >
                          {item.label}
                        </Link>
                        {item.children && (
                          <button type="button" aria-label={`${item.label} menu`} aria-expanded={shown} onClick={() => setSection(shown ? null : item.href)} className="-mr-1 inline-flex size-12 items-center justify-center rounded-full text-white/85 hover:bg-white/10">
                            <ChevronDown className={`size-5 transition-transform duration-300 ${shown ? "rotate-180" : ""}`} />
                          </button>
                        )}
                      </div>
                      {item.children && shown && (
                        <ul className="mb-3 grid gap-x-3 rounded-2xl bg-white/7 px-4 py-1 sm:grid-cols-2">
                          {item.children.map((c) => (
                            <li key={c.href}>
                              <Link href={c.href} onClick={() => setOpen(false)} className="flex min-h-11 items-center justify-between gap-2 font-semibold text-white/90 hover:text-white">
                                {c.label}
                                {c.note && <span className="rounded-full bg-white/12 px-2 py-0.5 text-[0.7rem]">{c.note}</span>}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>
            {/* Always in reach, whatever is open above. */}
            <div className="container-st grid shrink-0 grid-cols-2 gap-2.5 border-t border-white/12 pb-5 pt-4 sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none">
              <Link href="/enquire" onClick={() => setOpen(false)} className={buttonClass("gold", "lg", "col-span-2 sm:col-span-1")}>Book Now</Link>
              <Link href="/account" onClick={() => setOpen(false)} className={buttonClass("outline-light", "md", `whitespace-nowrap px-2! max-[359px]:gap-1.5 max-[359px]:text-[0.8rem] sm:h-13 ${whatsappLink() ? "" : "col-span-2 sm:col-span-1"}`)}>
                <Ticket className="size-4" /> Track a booking
              </Link>
              {whatsappLink() && (
                <a href={whatsappLink()!} target="_blank" rel="noopener noreferrer" className={buttonClass("outline-light", "md", "px-2! sm:h-13")}>
                  <WhatsAppIcon className="size-4" /> WhatsApp
                </a>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
