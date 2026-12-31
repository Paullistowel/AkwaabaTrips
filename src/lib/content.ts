import { gh, photos, type Photo } from "./photos";

/** Fixed vocabulary and editorial copy. Inventory, airports and destinations live in the database. */

export const propertyKinds = {
  hotel: "Hotel",
  guest_house: "Guest house",
  apartment: "Apartment",
  airbnb: "Airbnb-style stay",
  villa: "Villa",
  holiday_home: "Holiday home",
} as const;
export type PropertyKind = keyof typeof propertyKinds;
export const kindsFor = { hotel: ["hotel", "guest_house"], apartment: ["apartment", "airbnb", "villa", "holiday_home"] } as const satisfies Record<string, readonly PropertyKind[]>;

export type Collection = { slug: string; title: string; text: string; image: Photo };
export const collections: Collection[] = [
  { slug: "near-knust", title: "Apartments Near KNUST", text: "Ayeduase, Kotei, Bomso and the streets around campus.", image: photos.knustHall },
  { slug: "student", title: "Affordable Student Getaways", text: "Simple, well-priced places for students and visiting friends.", image: { src: gh("knust-science"), alt: "Aboagye Menyeh Complex at KNUST" } },
  { slug: "luxury", title: "Luxury Short-Stay Apartments", text: "More space, better finishes and a quieter address.", image: { src: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0", alt: "Living room with floor-to-ceiling windows" } },
  { slug: "weekend", title: "Weekend Getaway Apartments", text: "Friday to Sunday, with nothing to organise but the food.", image: photos.kumasiView },
  { slug: "house-party", title: "House Party Accommodation", text: "Places where the owner has agreed to host events.", image: { src: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d", alt: "Balloons at a house party" } },
  { slug: "group", title: "Group and Friends Accommodation", text: "Several bedrooms and one bill to split.", image: { src: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac", alt: "Group of friends together outdoors" } },
  { slug: "family", title: "Family Apartments", text: "A kitchen, a living room and separate bedrooms.", image: photos.apartmentLiving },
  { slug: "premium", title: "Premium Airbnb-Style Stays", text: "Hosted homes with character.", image: { src: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace", alt: "Styled living room in a hosted home" } },
];

/** Areas around KNUST that customers search by. Values match properties.area. */
export const knustAreas = ["KNUST Campus", "Ayeduase", "Kotei", "Bomso", "Kentinkrono", "Oduom", "Deduako", "Ahinsan"];

/** Areas offered in the apartment filter. */
export const stayAreas = [...knustAreas, "East Legon"];
/** Places shown under Apartment Reservations on the home page: some in Kumasi, the rest around the country. */
export const apartmentPlaces = [
  { title: "KNUST Campus", city: "Kumasi", query: "area=KNUST+Campus", src: gh("knust-science") },
  { title: "East Legon", city: "Accra", query: "area=East+Legon", src: photos.accraAerial.src },
  { title: "Ayeduase", city: "Kumasi", query: "area=Ayeduase", src: photos.suiteTimber.src },
  { title: "Cape Coast", query: "city=cape-coast", src: photos.capeCoastCastle.src },
  { title: "Takoradi", query: "city=takoradi", src: gh("africabeach-1") },
  { title: "Bomso", city: "Kumasi", query: "area=Bomso", src: photos.apartmentLiving.src },
  { title: "Tamale", query: "city=tamale", src: photos.tamaleTerminal.src },
  { title: "Ada", query: "city=ada", src: gh("ada") },
];

export type PackageCategory = { slug: string; label: string; title: string; summary: string; image: Photo };
export const packageCategories: PackageCategory[] = [
  { slug: "ghana", label: "Heritage and coast", title: "Accra, Cape\u00a0Coast and\u00a0Elmina", summary: "Castles, canopy walks and fishing harbours along the Central Region coast.", image: { src: gh("elmina"), alt: "Elmina Castle above the shore" } },
  { slug: "safari", label: "Northern safari", title: "Mole and the north", summary: "Fly to Tamale, continue by road to Mole National Park and visit Larabanga on the way.", image: photos.larabanga },
  { slug: "weekend", label: "Weekend getaways", title: "Two nights away", summary: "Aburi, Ada, Akosombo or Kumasi, with the stay and the drive arranged together.", image: photos.adomi },
  { slug: "family", label: "Family trips", title: "Room for everyone", summary: "Family apartments, transfers with space for luggage and an easy pace.", image: photos.boti },
  { slug: "group", label: "Group travel", title: "One itinerary for the whole group", summary: "School, church, corporate and alumni groups, planned with a single contact.", image: photos.kakum },
  { slug: "business", label: "Business travel", title: "Accra, Kumasi, Takoradi, Tamale", summary: "Domestic flights, a hotel near your meetings and a car at the airport.", image: photos.lounge },
];

/** What each route's window looks out on: the destination's own photograph, except where a better view of the city exists. */
export const routeImages = (destinations: { slug: string; image_src: string | null; image_alt: string | null }[]): Record<string, Photo> => ({
  ...Object.fromEntries(destinations.flatMap((d) => (d.image_src ? [[d.slug, { src: d.image_src, alt: d.image_alt ?? "" }]] : []))),
  kumasi: photos.kumasiPalace,
});
