import { Reveal } from "@/components/ui/Reveal";

/** Numbered explanation of how an enquiry-led booking works. */
export function Steps({ title, steps }: { title: string; steps: { title: string; text: string }[] }) {
  return (
    <section className="bg-ivory py-20 lg:py-28">
      <div className="container-st">
        <Reveal>
          <h2 className="max-w-2xl font-display text-4xl leading-tight text-midnight sm:text-5xl">{title}</h2>
        </Reveal>
        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((s, i) => (
            <li key={s.title}>
              <Reveal delay={i * 0.1} className="border-t border-midnight/15 pt-7">
                <span className="font-display text-5xl text-midnight">{i + 1}</span>
                <h3 className="mt-5 text-lg font-bold text-midnight">{s.title}</h3>
                <p className="mt-3 text-[0.95rem] leading-relaxed text-graphite/80">{s.text}</p>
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
