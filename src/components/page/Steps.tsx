import type { AdinkraName } from "@/lib/adinkra";
import { Adinkra } from "@/components/ui/Adinkra";
import { Reveal } from "@/components/ui/Reveal";
import { WaveField } from "@/components/ui/WaveField";

/** Help me and let me help you; the winding road; the good family. */
const symbols: AdinkraName[] = ["boa-me", "nkyinkyim", "abusua-pa"];

/** Numbered explanation of how an enquiry-led booking works. */
export function Steps({ title, steps }: { title: string; steps: { title: string; text: string }[] }) {
  return (
    <section className="relative overflow-hidden bg-ivory py-20 lg:py-28">
      <WaveField tone="dark" className="inset-x-0 bottom-0 h-2/3 [mask-image:linear-gradient(to_top,black,transparent)]" />
      <div className="container-st relative">
        <Reveal>
          <h2 className="max-w-2xl h-section text-midnight">{title}</h2>
        </Reveal>
        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-0">
          {steps.map((s, i) => (
            <li key={s.title} className="relative md:pr-10">
              {/* The line runs from each number to the next. */}
              {i < steps.length - 1 && <span aria-hidden data-motion="left" data-delay={350 + i * 450} className="absolute left-22 right-5 top-8 hidden h-px bg-midnight/25 md:block" />}
              <Reveal delay={i * 0.45}>
                <span className="grid size-16 place-items-center rounded-full bg-midnight text-gold"><Adinkra name={symbols[i % 3]} className="size-8" /></span>
                <h3 className="mt-6 text-lg font-bold text-midnight">{i + 1}. {s.title}</h3>
                <p className="mt-2.5 max-w-sm leading-relaxed text-graphite/85">{s.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export const enquirySteps = (noun: "flight" | "stay" | "transfer") => [
  { title: "Send your request", text: "Choose your dates and add your contact details. You receive a booking reference immediately." },
  {
    title: "We check it",
    text: {
      flight: "We look up current airline schedules, seats and fares for your dates and send you the options.",
      stay: "We confirm availability, the rate and any house rules with the property.",
      transfer: "We confirm a vehicle and driver for your time, and send a quotation if the price depends on the route.",
    }[noun],
  },
  { title: "You decide", text: "Nothing is booked until you accept. We then arrange payment with you directly and mark your booking confirmed." },
];
