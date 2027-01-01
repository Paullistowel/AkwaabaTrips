import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { photos } from "@/lib/photos";
import { phoneLinks, site, whatsappLink } from "@/lib/site";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import { PageHero } from "@/components/page/PageHero";
import { EnquiryForm } from "@/components/booking/EnquiryForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with Akwaaba Trips.",
};

export default function ContactPage() {
  const c = site.contact;
  const channels = [
    phoneLinks.length > 0 && { icon: Phone, label: "Call us", links: phoneLinks },
    whatsappLink() && { icon: WhatsAppIcon, label: "WhatsApp", links: [{ label: c.whatsapp, href: whatsappLink()! }] },
    c.email && { icon: Mail, label: "Email", links: [{ label: c.email, href: `mailto:${c.email}` }] },
    c.address && { icon: MapPin, label: "Visit", value: c.address },
    c.hours && { icon: Clock, label: "Hours", value: c.hours },
  ].filter(Boolean) as { icon: typeof Phone | typeof WhatsAppIcon; label: string; value?: string; links?: { label: string; href: string }[] }[];

  return (
    <>
      <PageHero symbol="boa-me"
        title="Contact us"
        text="Questions about a booking, a property or a trip. Send a message and we'll reply."
        photo={photos.kumasiPalace}
        crumbs={[{ label: "Contact" }]}
      />
      <section className="bg-ivory section">
        <div className="container-st grid gap-4 lg:gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <aside className="max-sm:divide-y max-sm:divide-mist max-sm:rounded-[1.1rem] max-sm:bg-white max-sm:px-4 max-sm:ring-1 max-sm:ring-mist sm:space-y-4 lg:sticky lg:top-28 lg:self-start">
            {channels.length > 0 ? (
              channels.map((ch) => (
                <div key={ch.label} className="flex items-center gap-3.5 py-2.5 sm:gap-4 sm:rounded-[1.1rem] sm:bg-white sm:p-5 sm:ring-1 sm:ring-mist">
                  <span className="inline-flex size-10 shrink-0 sm:size-12 items-center justify-center rounded-full bg-midnight text-gold"><ch.icon className="size-5" strokeWidth={1.6} /></span>
                  <div className="min-w-0">
                    <p className="text-sm text-graphite/75">{ch.label}</p>
                    {ch.links ? <span className="flex flex-wrap gap-x-5 sm:block">{ch.links.map((l) => <a key={l.href} href={l.href} className="flex min-h-9 items-center break-words font-semibold sm:min-h-8 text-midnight hover:underline">{l.label}</a>)}</span> : <p className="font-semibold text-midnight">{ch.value}</p>}
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-[1.1rem] bg-midnight p-8 text-white">
                <p className="font-display text-3xl">We&apos;d love to hear from you.</p>
                <p className="mt-4 text-sm leading-relaxed text-white/85">Use the form to reach our team. Tell us how you&apos;d prefer to be contacted and we&apos;ll get back to you.</p>
              </div>
            )}
          </aside>
          <EnquiryForm service="general" messageLabel="How can we help?" messagePlaceholder="Tell us about your trip or question…" />
        </div>
      </section>
    </>
  );
}
