import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { photos } from "@/lib/photos";
import { buttonClass } from "@/components/ui/Button";

/** Airport transfers: one quiet photograph, one line, one action. */
export function TransferCard({ seats }: { seats: number }) {
  return (
    <div data-motion="rise" className="relative grid overflow-hidden rounded-[1.1rem] bg-white ring-1 ring-mist sm:grid-cols-[5fr_6fr] lg:min-h-[27rem] lg:grid-cols-[5fr_7fr]">
      <div className="flex flex-col items-start justify-center p-5 sm:px-7 sm:py-9 lg:px-14">
        <h3 className="font-display text-[1.75rem] leading-none text-midnight sm:text-4xl lg:text-5xl">Airport Transfers</h3>
        <p className="mt-2.5 max-w-xs leading-relaxed sm:mt-4 sm:text-lg text-graphite/80">Someone waiting when you land, for one traveller or a group of {seats}.</p>
        <Link href="/transfers" className={buttonClass("navy", "md", "mt-4 sm:mt-8")}>Request a transfer <ArrowRight className="size-4" /></Link>
      </div>
      <div data-motion="right" className="relative min-h-40 border-t-2 border-gold sm:border-l-2 sm:border-t-0">
        <Image src={photos.transferWelcome.src} alt={photos.transferWelcome.alt} fill sizes="(min-width:1024px) 58vw, (min-width:640px) 55vw, 100vw" className="object-cover object-[40%_50%]" />
      </div>
    </div>
  );
}
