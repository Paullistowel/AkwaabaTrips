/**
 * Central business configuration.
 *
 * IMPORTANT: contact details are intentionally empty. Set the matching env variables with
 * verified Akwaaba Trips details. Components only render a contact channel when a value is
 * present, so nothing invented is ever shown to customers.
 */
export const site = {
  name: "Akwaaba Trips",
  tagline: "Your journey. Your stay. Your experience.",
  description:
    "Domestic flight booking assistance, hotel reservations, short-stay apartments and airport transfers across Ghana, arranged by Akwaaba Trips.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  contact: {
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "",
    whatsapp: process.env.NEXT_PUBLIC_CONTACT_WHATSAPP ?? "",
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
    address: process.env.NEXT_PUBLIC_CONTACT_ADDRESS ?? "",
    hours: process.env.NEXT_PUBLIC_CONTACT_HOURS ?? "",
  },
} as const;

/** wa.me link with a prefilled message, or null when no WhatsApp number is configured. */
export const whatsappLink = (text?: string) => {
  const n = site.contact.whatsapp.replace(/\D/g, "");
  return n ? `https://wa.me/${n}${text ? `?text=${encodeURIComponent(text)}` : ""}` : null;
};

export type NavItem = { label: string; href: string; children?: { label: string; href: string; note?: string }[] };

export const mainNav: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "Flights",
    href: "/flights",
    children: [
      { label: "Domestic Flights", href: "/flights" },
      { label: "International Flights", href: "/flights/international", note: "Unavailable" },
      { label: "Flight Enquiries", href: "/flights/enquiries" },
    ],
  },
  {
    label: "Hotels",
    href: "/hotels",
    children: [
      { label: "Explore Hotels", href: "/hotels" },
      { label: "Hotels in Kumasi", href: "/hotels?city=kumasi" },
      { label: "Hotels Nationwide", href: "/stays?type=hotel" },
    ],
  },
  {
    label: "Apartments",
    href: "/apartments",
    children: [
      { label: "Stay in Kumasi", href: "/apartments" },
      { label: "Apartments Near KNUST", href: "/apartments/browse?collection=near-knust" },
      { label: "Short-Stay Apartments", href: "/apartments/browse" },
      { label: "Airbnb & Holiday Homes", href: "/apartments/browse?type=airbnb,villa,holiday_home" },
      { label: "Group Getaways", href: "/apartments/group-getaways" },
    ],
  },
  { label: "Airport Transfers", href: "/transfers" },
  { label: "Destinations", href: "/destinations" },
  { label: "Contact Us", href: "/contact" },
];
