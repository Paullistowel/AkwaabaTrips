import { phoneLinks, site, whatsappLink } from "@/lib/site";

const contactWays = [
  ...phoneLinks.map((p) => `[${p.label}](${p.href})`),
  whatsappLink() && `[WhatsApp](${whatsappLink()})`,
  site.contact.email && `[${site.contact.email}](mailto:${site.contact.email})`,
].filter(Boolean).join(", ");

/** Written answers to common questions. Shown instantly in the help panel and given to the AI assistant as facts. */
export const helpTopics: { q: string; a: string }[] = [
  { q: "How do I book?", a: "Choose a [flight](/flights), [hotel](/hotels), [apartment](/apartments) or [airport transfer](/transfers) and send a request. You get a reference straight away. We then check availability and the price and contact you. Nothing is booked until we confirm it." },
  { q: "Do I pay on the website?", a: "No. The website doesn't take payments. Once we've checked your request, we agree the price and payment with you directly." },
  { q: "Where can you book flights to?", a: "We arrange domestic flights within Ghana. International flights aren't available at the moment. We don't show live schedules or fares, so [send a flight request](/flights) and we'll check them for you." },
  { q: "How do I check my booking?", a: "Open [Track a booking](/account) and enter your reference and the email address you used." },
  { q: "Can I stay near KNUST?", a: "Yes, that's one of our main areas: Ayeduase, Kotei, Bomso, Kentinkrono and other streets around campus. See [apartments near KNUST](/apartments/browse?collection=near-knust)." },
  { q: "Can you pick me up at the airport?", a: "Yes. We arrange pickups, drop-offs, private vehicles and group transport. [Request a transfer](/transfers) with your flight time, passengers and luggage." },
  { q: "How do I change or cancel?", a: "You can't change a booking on the website. [Send us a message](/contact) with your reference and what you'd like to change, and the team will tell you what's possible." },
  { q: "How do I contact you?", a: `${contactWays ? `Reach us on ${contactWays}, or` : "You can"} [send us a message](/contact) here.` },
];

export type ChatMessage = { role: "user" | "assistant"; text: string };
/** One JSON object per line is streamed from /api/chat. */
export type ChatEvent = { t: "text" | "status" | "error" | "offline"; v: string } | { t: "done" };
export const MAX_QUESTION = 1000;
