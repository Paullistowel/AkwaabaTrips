import type { Metadata } from "next";
import credits from "@/lib/photo-credits.json";

export const metadata: Metadata = { title: "Photo Credits" };

export default function CreditsPage() {
  return (
    <>
      <div className="h-20 bg-midnight lg:h-24" />
      <section className="bg-ivory py-16"><div className="container-st max-w-4xl!">
        <h1 className="font-display text-5xl text-midnight">Photo credits</h1>
        <p className="mt-5 leading-relaxed text-graphite/85">Photographs of places, hotels and vehicles in Ghana come from Wikimedia Commons and Wikipedia contributors under the licences below. They have been resized and compressed. Other photographs are from Unsplash.</p>
        <ul className="mt-10 divide-y divide-midnight/10 border-y border-midnight/10">
          {Object.entries(credits).map(([k, c]) => (
            <li key={k} className="py-3 text-[0.95rem] text-midnight"><a href={c.page} className="break-words font-semibold underline underline-offset-4" rel="noopener noreferrer" target="_blank">{c.title}</a> by {c.by || "unknown author"}, {c.licenceUrl ? <a href={c.licenceUrl} className="underline underline-offset-4" rel="noopener noreferrer" target="_blank">{c.licence}</a> : c.licence}</li>
          ))}
        </ul>
      </div></section>
    </>
  );
}
