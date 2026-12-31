import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { buttonClass } from "@/components/ui/Button";

export function CtaBand({ title, text, href = "/enquire", label = "Make a Reservation" }: { title: string; text: string; href?: string; label?: string }) {
  return (
    <section className="relative overflow-hidden bg-midnight py-20 text-white">
      <svg aria-hidden viewBox="0 0 1200 200" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full"><path d="M-20 190 C 260 170, 420 20, 700 70 S 1080 60, 1230 -10" pathLength={1} fill="none" stroke="var(--color-gold)" strokeOpacity={0.35} strokeWidth={1.5} vectorEffect="non-scaling-stroke" className="cta-path" /></svg>
      <div className="container-st relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <h2 className="font-display text-4xl leading-tight sm:text-5xl">{title}</h2>
          <p className="mt-4 text-white/85">{text}</p>
        </div>
        <Link href={href} className={buttonClass("gold", "lg", "shrink-0")}>
          {label} <ArrowRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}
