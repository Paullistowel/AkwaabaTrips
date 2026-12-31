/**
 * Central business configuration.
 *
 * The phone numbers and email address below were supplied by Akwaaba Trips. An env variable
 * replaces the matching value. Components only render a contact channel when a value is
 * present, so leave unknown ones empty rather than inventing them.
 */
export const site = {
  name: "Akwaaba Trips",
  tagline: "Your journey. Your stay. Your experience.",
  description:
    "Domestic flight booking assistance, hotel reservations, short-stay apartments and airport transfers across Ghana, arranged by Akwaaba Trips.",
  // Vercel supplies its production address while building, until a domain is set here.
  url: process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  contact: {
    /** Separate several numbers with commas. */
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE || "053 081 3883, 059 442 2222",
    whatsapp: process.env.NEXT_PUBLIC_CONTACT_WHATSAPP || "053 081 3883",
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "akwaabatrips@gmail.com",
    address: process.env.NEXT_PUBLIC_CONTACT_ADDRESS ?? "",
    hours: process.env.NEXT_PUBLIC_CONTACT_HOURS ?? "",
  },
} as const;

/** Every phone number with a link that also dials from outside Ghana. */
export const phoneLinks = site.contact.phone.split(",").map((n) => n.trim()).filter(Boolean)
  .map((label) => ({ label, href: `tel:${label.replace(/[^\d+]/g, "").replace(/^0/, "+233")}` }));

/** wa.me link with a prefilled message, or null when no WhatsApp number is configured. */
export const whatsappLink = (text?: string) => {
  const n = site.contact.whatsapp.replace(/\D/g, "").replace(/^0/, "233"); // wa.me only accepts the international form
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
