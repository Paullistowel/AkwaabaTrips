import type { MetadataRoute } from "next";
import { findProperties, getDestinations, getRegions } from "@/lib/server/catalog";
import { site } from "@/lib/site";

export const dynamic = "force-dynamic";

const pages = ["", "/flights", "/flights/enquiries", "/flights/international", "/hotels", "/apartments", "/apartments/browse", "/apartments/group-getaways", "/transfers", "/destinations", "/stays", "/packages", "/about", "/contact", "/legal/privacy", "/legal/terms", "/legal/cookies", "/credits"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [destinations, regions, stays] = await Promise.all([getDestinations(), getRegions(), findProperties()]);
  return [
    ...pages,
    ...destinations.map((d) => `/destinations/${d.slug}`),
    ...regions.map((r) => `/stays/${r.slug}`),
    ...stays.filter((p) => !p.is_sample).map((p) => `/${p.category === "hotel" ? "hotels" : "apartments"}/${p.slug}`),
  ].map((path) => ({ url: site.url + path }));
}
