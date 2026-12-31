import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WaveField } from "@/components/ui/WaveField";
import { AdinkraField } from "@/components/ui/Adinkra";
import { buttonClass } from "@/components/ui/Button";

export function CtaBand({ title, text, href = "/enquire", label = "Make a Reservation" }: { title: string; text: string; href?: string; label?: string }) {
  return (
    <section data-glow className="relative overflow-hidden bg-midnight py-24 text-white lg:py-32">
      <AdinkraField name="dwennimmen" className="text-gold" />
      <WaveField className="inset-0 [mask-image:linear-gradient(to_top,black,transparent_70%)] md:[mask-image:linear-gradient(to_right,transparent_30%,black_75%)]" />
      <div className="container-st relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-2xl">
          <h2 className="h-section">{title}</h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85">{text}</p>
        </div>
        <Link href={href} className={buttonClass("gold", "lg", "shrink-0")}>
          {label} <ArrowRight className="size-4" />
        </Link>
      </div>
    </section>
  );
}
