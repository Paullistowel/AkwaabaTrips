import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { photos } from "@/lib/photos";
import { buttonClass } from "@/components/ui/Button";

/** Airport transfers: one quiet photograph, one line, one action. */
export function TransferCard({ seats }: { seats: number }) {
  return (
    <div data-motion="rise" className="relative grid overflow-hidden rounded-[1.1rem] bg-white ring-1 ring-mist lg:min-h-[27rem] lg:grid-cols-[5fr_7fr]">
      <div className="flex flex-col items-start justify-center px-7 py-10 sm:px-10 lg:px-14">
        <h3 className="font-display text-4xl leading-none text-midnight sm:text-5xl">Airport Transfers</h3>
        <p className="mt-4 max-w-xs text-lg leading-relaxed text-graphite/80">Someone waiting when you land, for one traveller or a group of {seats}.</p>
        <Link href="/transfers" className={buttonClass("navy", "lg", "mt-8")}>Request a transfer <ArrowRight className="size-4" /></Link>
      </div>
      <div data-motion="right" className="relative min-h-64 border-t-2 border-gold sm:min-h-80 lg:border-l-2 lg:border-t-0">
        <Image src={photos.transferWelcome.src} alt={photos.transferWelcome.alt} fill sizes="(min-width:1024px) 58vw, 100vw" className="object-cover object-[40%_50%]" />
      </div>
    </div>
  );
}
