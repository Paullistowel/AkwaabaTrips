"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const items = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/bookings", label: "Bookings" },
  { href: "/admin/flights", label: "Flights", admin: true },
  { href: "/admin/destinations", label: "Destinations", admin: true },
  { href: "/admin/properties?category=hotel", label: "Hotels", admin: true },
  { href: "/admin/properties?category=apartment", label: "Apartments", admin: true },
  { href: "/admin/transfers", label: "Transfers", admin: true },
  { href: "/admin/reviews", label: "Reviews", admin: true },
  { href: "/admin/team", label: "Team", admin: true },
  { href: "/admin/settings", label: "Settings", admin: true },
];

export function AdminNav({ admin }: { admin: boolean }) {
  const path = usePathname();
  const category = useSearchParams().get("category");
  const active = (href: string) => {
    const [p, q] = href.split("?category=");
    return p === "/admin" ? path === p : path.startsWith(p) && (!q || q === category);
  };
  return (
    <nav aria-label="Dashboard" className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col">
      {items.filter((i) => admin || !i.admin).map((i) => (
        <Link key={i.href} href={i.href} aria-current={active(i.href) ? "page" : undefined} className={`whitespace-nowrap rounded-md px-3 py-2.5 text-[0.95rem] font-semibold ${active(i.href) ? "bg-gold text-midnight" : "text-white/85 hover:bg-white/10"}`}>{i.label}</Link>
      ))}
    </nav>
  );
}
