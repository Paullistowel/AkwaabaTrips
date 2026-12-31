"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Images, X } from "lucide-react";

type Item = { src: string; alt: string; credit?: string };

/** Photo grid with a keyboard-friendly full-screen viewer. */
export function Gallery({ photos, sample }: { photos: Item[]; sample?: boolean }) {
  const [at, setAt] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const move = (d: number) => setAt((i) => (i === null ? i : (i + d + photos.length) % photos.length));

  useEffect(() => {
    const el = dialog.current;
    if (at !== null && el && !el.open) el.showModal();
    if (at === null && el?.open) el.close();
  }, [at]);

  if (!photos.length) return null;
  const shown = photos.slice(0, 3);
  return (
    <div>
      <div className={`grid gap-3 ${shown.length === 1 ? "" : shown.length === 2 ? "sm:grid-cols-2" : "sm:grid-cols-[2fr_1fr] sm:grid-rows-2"}`}>
        {shown.map((p, i) => (
          <button key={p.src} type="button" onClick={() => setAt(i)} aria-label={`Open photo: ${p.alt}`}
            className={`group relative overflow-hidden rounded-[1.1rem] bg-mist ${shown.length === 3 && i === 0 ? "aspect-[4/3] sm:row-span-2 sm:aspect-auto sm:min-h-[28rem]" : shown.length === 3 ? "hidden sm:block" : "aspect-[4/3] sm:aspect-[16/10] sm:max-h-[34rem] sm:w-full"}`}>
            <Image src={p.src} alt={p.alt} fill priority={i === 0} sizes={i === 0 ? "(min-width:640px) 65vw, 100vw" : "(min-width:640px) 33vw, 100vw"} className="object-cover transition-transform duration-[1.4s] ease-premium group-hover:scale-[1.03]" />
            {i === 0 && photos.length > 1 && (
              <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-midnight"><Images className="size-4" /> {photos.length} photos</span>
            )}
          </button>
        ))}
      </div>
      {sample && <p className="mt-2 text-sm text-graphite/75">Illustrative stock photographs, not a real property.</p>}
      <dialog ref={dialog} onClose={() => setAt(null)} onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }} aria-label="Photo viewer" className="m-0 h-dvh max-h-none w-screen max-w-none bg-midnight/97 p-0 text-white backdrop:bg-midnight">
        {at !== null && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between p-4">
              <p className="text-sm">{at + 1} of {photos.length}</p>
              <button type="button" onClick={() => setAt(null)} aria-label="Close viewer" className="inline-flex size-11 items-center justify-center rounded-full hover:bg-white/10"><X className="size-5" /></button>
            </div>
            <div className="relative min-h-0 flex-1">
              <Image src={photos[at].src} alt={photos[at].alt} fill sizes="100vw" className="object-contain" />
              {photos.length > 1 && (
                <>
                  <button type="button" onClick={() => move(-1)} aria-label="Previous photo" className="absolute left-3 top-1/2 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-midnight/70 hover:bg-graphite"><ChevronLeft /></button>
                  <button type="button" onClick={() => move(1)} aria-label="Next photo" className="absolute right-3 top-1/2 inline-flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-midnight/70 hover:bg-graphite"><ChevronRight /></button>
                </>
              )}
            </div>
            <p className="p-4 text-center text-sm text-white/85">{photos[at].alt}{photos[at].credit && <span className="text-white/65"> · {photos[at].credit}</span>}</p>
          </div>
        )}
      </dialog>
    </div>
  );
}
