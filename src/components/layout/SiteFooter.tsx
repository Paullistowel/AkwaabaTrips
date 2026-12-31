import Link from "next/link";
import { Mail, MapPin, Phone, MessageCircle, Clock } from "lucide-react";
import { site } from "@/lib/site";
import { Logo } from "@/components/ui/Logo";

const columns = [
  {
    title: "Services",
    links: [
      { label: "Domestic flights", href: "/flights" },
      { label: "Hotels", href: "/hotels" },
      { label: "Apartments", href: "/apartments" },
      { label: "Airport transfers", href: "/transfers" },
      { label: "Ghana trips", href: "/packages" },
    ],
  },
  {
    title: "Explore",
    links: [
      { label: "Destinations", href: "/destinations" },
      { label: "Stays by region", href: "/stays" },
      { label: "Apartments near KNUST", href: "/apartments/browse?collection=near-knust" },
      { label: "Group getaways", href: "/apartments/group-getaways" },
      { label: "About us", href: "/about" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Contact us", href: "/contact" },
      { label: "Track a booking", href: "/account" },
      { label: "Privacy policy", href: "/legal/privacy" },
      { label: "Terms & conditions", href: "/legal/terms" },
      { label: "Photo credits", href: "/credits" },
    ],
  },
];

export function SiteFooter() {
  const { contact } = site;
  const channels = [
    contact.phone && { icon: Phone, label: contact.phone, href: `tel:${contact.phone.replace(/\s/g, "")}` },
    contact.whatsapp && { icon: MessageCircle, label: "WhatsApp", href: `https://wa.me/${contact.whatsapp.replace(/\D/g, "")}` },
    contact.email && { icon: Mail, label: contact.email, href: `mailto:${contact.email}` },
    contact.address && { icon: MapPin, label: contact.address },
    contact.hours && { icon: Clock, label: contact.hours },
  ].filter(Boolean) as { icon: typeof Phone; label: string; href?: string }[];

  return (
    <footer className="relative overflow-hidden bg-midnight text-white">
      <div aria-hidden className="pointer-events-none absolute -bottom-[0.18em] left-1/2 -translate-x-1/2 select-none whitespace-nowrap font-display text-[24vw] leading-none text-outline footer-drift opacity-60">
        Akwaaba
      </div>

      <div className="container-st relative pb-16 pt-20 lg:pt-24">
        <div className="grid gap-14 lg:grid-cols-[1.3fr_2fr]">
          <div>
            <Logo />
            <p className="mt-6 max-w-sm font-display text-2xl leading-snug text-white/90">{site.tagline}</p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/55">Flights, stays and transfers within Ghana.</p>

            <ul className="mt-8 space-y-3 text-sm">
              {channels.length > 0 ? (
                channels.map(({ icon: Icon, label, href }) => (
                  <li key={label} className="flex items-center gap-3 text-white/75">
                    <Icon className="size-4 text-gold" strokeWidth={1.6} aria-hidden />
                    {href ? (
                      <a href={href} className="transition hover:text-gold-warm">{label}</a>
                    ) : (
                      <span>{label}</span>
                    )}
                  </li>
                ))
              ) : (
                <li>
                  <Link href="/contact" className="inline-flex items-center gap-3 text-white/75 transition hover:text-gold-warm">
                    <Mail className="size-4 text-gold" strokeWidth={1.6} aria-hidden /> Send us a message
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3">
            {columns.map((col) => (
              <div key={col.title}>
                <h3 className="text-sm font-bold text-gold">{col.title}</h3>
                <ul className="mt-5 space-y-3">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-sm text-white/70 transition hover:text-white">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-20 flex flex-col gap-4 border-t border-white/10 pt-8 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Akwaaba Trips. All rights reserved.</p>
          <p>Listing a hotel here does not imply a partnership with that hotel.</p>
        </div>
      </div>
    </footer>
  );
}
