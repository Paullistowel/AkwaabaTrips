/**
 * Site photography.
 * - gh(): photographs of the actual place, self-hosted from Wikimedia Commons under open
 *   licences. Attribution lives in photo-credits.json and is published at /credits.
 * - u(): Unsplash atmosphere photography (free commercial licence).
 */
const u = (id: string) => `https://images.unsplash.com/photo-${id}`;
export const gh = (key: string) => `/images/gh/${key}.webp`;

export type Photo = { src: string; alt: string };

export const photos = {
  // Aviation
  heroWing: { src: u("1436491865332-7a61a109cc05"), alt: "Aircraft wing above a sea of sunlit clouds" },
  windowSunset: { src: u("1488085061387-422e29b40080"), alt: "Sunset seen through an aircraft window" },
  cloudsAbove: { src: u("1500835556837-99ac94a94552"), alt: "Golden light breaking through clouds seen from an aircraft" },
  lounge: { src: u("1530521954074-e64f6810b32d"), alt: "Traveller relaxing in an airport lounge as a plane departs" },
  departures: { src: u("1517400508447-f8dd518b86db"), alt: "Traveller reading the departures board in an airport hall" },
  passionAir: { src: gh("passionair-tamale"), alt: "PassionAir Dash 8 on the apron at Tamale airport" },
  kumasiAirport: { src: gh("kumasi-airport"), alt: "Terminal building at Kumasi airport" },
  tamaleTerminal: { src: gh("tamale"), alt: "Passenger terminal at Tamale airport" },

  // Stays
  resortDeck: { src: u("1566073771259-6a8506099945"), alt: "Resort pool deck with sun loungers and timber pavilion" },
  suiteTimber: { src: u("1582719478250-c89cae4dc85b"), alt: "Hotel suite with timber floors and garden view" },
  apartmentLiving: { src: u("1522708323590-d24dbb6b0267"), alt: "Bright apartment living and dining space" },
  seaViewRoom: { src: u("1501117716987-c8c394bb29df"), alt: "Bedroom opening onto a sea view" },

  // Transfers
  suv: { src: gh("car-suv"), alt: "White Toyota Land Cruiser" },

  transferWelcome: { src: gh("transfer-welcome"), alt: "Driver in a grey suit opening the rear door of a black car" }, // Pexels, credited at /credits

  // Ghana
  capeCoastCastle: { src: u("1651860282137-a59f01d2db7b"), alt: "Cannons on the ramparts of Cape Coast Castle overlooking the Atlantic" },
  capeCoastBoats: { src: u("1712700639901-7dd3a5173d99"), alt: "Painted fishing canoes on the beach at Cape Coast" },
  accraBlackStar: { src: u("1727023663921-967d01f69c7e"), alt: "Independence Arch with the Black Star in Accra" },
  accraAerial: { src: u("1568025848823-86404cd04ad1"), alt: "Aerial view over Accra" },
  accraLabadi: { src: gh("accra-labadi"), alt: "Painted canoe on Labadi Beach in Accra" },
  kumasiPalace: { src: gh("kumasi-manhyia"), alt: "Manhyia Palace Museum in Kumasi" },
  kumasiView: { src: gh("kumasi-view"), alt: "View across the rooftops of Kumasi" },
  knustHall: { src: gh("knust-1"), alt: "The Great Hall at KNUST, Kumasi" },
  knustAerial: { src: gh("knust-2"), alt: "KNUST Great Hall and surrounding campus" },
  knustHall2: { src: gh("knust-3"), alt: "Architecture of the KNUST Great Hall" },
  boti: { src: gh("boti"), alt: "The twin cascades of Boti Falls" },
  adomi: { src: gh("adomi"), alt: "Adomi Bridge crossing the Volta at Atimpoku" },
  larabanga: { src: gh("larabanga"), alt: "The whitewashed Larabanga Mosque" },
  kakum: { src: gh("kakum"), alt: "Canopy walkway above the forest at Kakum National Park" },
  mole: { src: gh("mole"), alt: "Elephant in the grassland of Mole National Park" },
  wli: { src: gh("wli"), alt: "Wli waterfalls in the Volta Region" },
  ankasa: { src: gh("ankasa"), alt: "Rainforest in the Ankasa Conservation Area" },
} satisfies Record<string, Photo>;
