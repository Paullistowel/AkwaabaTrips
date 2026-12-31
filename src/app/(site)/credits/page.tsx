import type { Metadata } from "next";
import { adinkra } from "@/lib/adinkra";
import credits from "@/lib/photo-credits.json";

export const metadata: Metadata = { title: "Photo Credits" };

export default function CreditsPage() {
  return (
    <>
      <div className="h-20 bg-midnight lg:h-24" />
      <section className="bg-ivory py-16"><div className="container-st max-w-4xl!">
        <h1 className="font-display text-5xl text-midnight">Photo credits</h1>
        <p className="mt-5 leading-relaxed text-graphite/85">Photographs of places, hotels and vehicles in Ghana come from Wikimedia Commons and Wikipedia contributors under the licences below. They have been resized and compressed. Other photographs are from Unsplash.</p>
        <p className="mt-4 leading-relaxed text-graphite/85">Home page video: <a href="https://www.pexels.com/video/aerial-view-of-accra-s-black-star-square-30444361/" className="font-semibold underline underline-offset-4" rel="noopener noreferrer" target="_blank">Black Star Square</a> by Bismark Dzahene-Quarshie Jnr. and <a href="https://www.pexels.com/video/people-on-shore-by-boat-near-accra-in-ghana-10295867/" className="font-semibold underline underline-offset-4" rel="noopener noreferrer" target="_blank">Beach near Accra</a> by Experience Africa Today, both from Pexels. Airport transfers photograph: <a href="https://www.pexels.com/photo/man-opening-a-car-door-8425044/" className="font-semibold underline underline-offset-4" rel="noopener noreferrer" target="_blank">Man opening a car door</a> by Pavel Danilyuk, from Pexels, with a background sign removed.</p>
        <p className="mt-4 leading-relaxed text-graphite/85">Adinkra symbol drawings from Wikimedia Commons, tidied and recoloured: {Object.values(adinkra).map((a, i) => <span key={a.name}>{i > 0 && ", "}<a href={`https://commons.wikimedia.org/wiki/File:${a.file}`} className="font-semibold underline underline-offset-4" rel="noopener noreferrer" target="_blank">{a.name}</a> by {a.by} ({a.licence === "CC BY-SA 4.0" ? <a href="https://creativecommons.org/licenses/by-sa/4.0" className="underline underline-offset-4" rel="noopener noreferrer" target="_blank">{a.licence}</a> : a.licence})</span>)}.</p>
        <ul className="mt-10 divide-y divide-midnight/10 border-y border-midnight/10">
          {Object.entries(credits).map(([k, c]) => (
            <li key={k} className="py-3 text-[0.95rem] text-midnight"><a href={c.page} className="break-words font-semibold underline underline-offset-4" rel="noopener noreferrer" target="_blank">{c.title}</a> by {c.by || "unknown author"}, {c.licenceUrl ? <a href={c.licenceUrl} className="underline underline-offset-4" rel="noopener noreferrer" target="_blank">{c.licence}</a> : c.licence}</li>
          ))}
        </ul>
      </div></section>
    </>
  );
}
