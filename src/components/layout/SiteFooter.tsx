import Link from "next/link";
import { Mail, MapPin, Phone, Clock } from "lucide-react";
import { phoneLinks, site, whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { CookieSettings } from "@/components/layout/CookieConsent";
import { adinkra, type AdinkraName } from "@/lib/adinkra";
import { Adinkra } from "@/components/ui/Adinkra";
import { KenteCloth } from "@/components/ui/Weave";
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
      { label: "Stay near KNUST", href: "/apartments/browse?collection=near-knust" },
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
      { label: "Cookies", href: "/legal/cookies" },
      { label: "Photo credits", href: "/credits" },
    ],
  },
];

export function SiteFooter() {
  const { contact } = site;
  const channels = [
    ...phoneLinks.map((p) => ({ icon: Phone, ...p })),
    whatsappLink() && { icon: WhatsAppIcon, label: "WhatsApp", href: whatsappLink()! },
    contact.email && { icon: Mail, label: contact.email, href: `mailto:${contact.email}` },
    contact.address && { icon: MapPin, label: contact.address },
    contact.hours && { icon: Clock, label: contact.hours },
  ].filter(Boolean) as { icon: typeof Phone | typeof WhatsAppIcon; label: string; href?: string }[];

  return (
    <footer className="bg-midnight text-white">
      <KenteCloth strips={1} />
      <div className="container-st pb-20 pt-10 sm:pb-8 lg:pt-14">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_2fr] lg:gap-16">
          <div>
            <Logo />
            <p className="mt-4 hidden max-w-xs text-[0.95rem] leading-relaxed text-white/75 sm:block">Flights, stays and transfers within Ghana.</p>
            <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2.5 text-[0.95rem]">
              {channels.map(({ icon: Icon, label, href }) => (
                <li key={label} className="flex items-center gap-2.5">
                  <Icon className="size-4 text-gold" strokeWidth={1.8} aria-hidden />
                  {href ? <a href={href} className="font-semibold transition hover:text-gold-warm">{label}</a> : <span>{label}</span>}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3">
            {columns.map((col, i) => (
              <div key={col.title} className={i === 2 ? "col-span-2 sm:col-span-1" : ""}>
                <h3 className="text-sm font-bold text-gold">{col.title}</h3>
                <ul className={`mt-3 text-[0.95rem] ${i === 2 ? "flex flex-wrap gap-x-5 sm:block" : ""}`}>
                  {col.links.map((l) => <li key={l.href}><Link href={l.href} className="inline-block py-1 text-white/75 transition hover:text-white">{l.label}</Link></li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-5 border-t border-white/12 pt-6 text-sm text-white/70 lg:flex-row lg:items-center lg:justify-between lg:pr-52">
          <p>© {new Date().getFullYear()} Akwaaba Trips. Listing a hotel does not imply a partnership with it. <CookieSettings className="underline underline-offset-4 transition hover:text-white" /></p>
          <Link href="/about#symbols" aria-label="What the Adinkra symbols on this website mean" className="flex items-center gap-3 text-gold/80 sm:gap-5 transition hover:text-gold">
            {(Object.keys(adinkra) as AdinkraName[]).map((name) => <Adinkra key={name} name={name} className="size-6" />)}
          </Link>
        </div>
      </div>
    </footer>
  );
}
