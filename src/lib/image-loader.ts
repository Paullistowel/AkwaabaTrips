/**
 * next/image loader for the three places photographs come from:
 * - /images/gh/*.webp   pre-generated at 480, 960 and 1600px
 * - /media/<id>         agency uploads, resized on request by the media route
 * - images.unsplash.com resized by the Unsplash CDN
 */
export const localWidths = [480, 960, 1600];

export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.startsWith("/images/gh/")) {
    const w = localWidths.find((x) => x >= width) ?? 1600;
    return src.replace(/\.webp$/, `-${w}.webp`);
  }
  if (src.startsWith("/media/")) return `${src}?w=${width}`;
  if (!src.startsWith("https://images.unsplash.com")) return `${src}${src.includes("?") ? "&" : "?"}w=${width}`;
  const url = new URL(src);
  url.searchParams.set("auto", "format");
  url.searchParams.set("fit", "crop");
  url.searchParams.set("w", String(width));
  url.searchParams.set("q", String(quality ?? 75));
  return url.toString();
}
