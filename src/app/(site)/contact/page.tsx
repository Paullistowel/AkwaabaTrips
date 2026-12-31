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
      <section className="bg-ivory py-16 lg:py-24">
        <div className="container-st grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            {channels.length > 0 ? (
              channels.map((ch) => (
                <div key={ch.label} className="flex items-center gap-4 rounded-[1.1rem] bg-white p-5 ring-1 ring-mist">
                  <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-midnight text-gold"><ch.icon className="size-5" strokeWidth={1.6} /></span>
                  <div className="min-w-0">
                    <p className="text-sm text-graphite/75">{ch.label}</p>
                    {ch.links ? ch.links.map((l) => <a key={l.href} href={l.href} className="block break-words py-0.5 font-semibold text-midnight hover:underline">{l.label}</a>) : <p className="font-semibold text-midnight">{ch.value}</p>}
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
