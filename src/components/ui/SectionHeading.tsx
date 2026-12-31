import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

type Props = {
  eyebrow?: string;
  title: ReactNode;
  text?: ReactNode;
  tone?: "dark" | "light";
  align?: "left" | "center";
  action?: ReactNode;
};

export function SectionHeading({ eyebrow, title, text, tone = "dark", align = "left", action }: Props) {
  const onDark = tone === "light";
  return (
    <Reveal
      className={`flex flex-col gap-6 md:flex-row md:items-end md:justify-between ${align === "center" ? "items-center text-center md:flex-col md:items-center" : ""}`}
    >
      <div className={align === "center" ? "max-w-3xl" : "max-w-2xl"}>
        {eyebrow && <p className={`eyebrow mb-5 ${onDark ? "text-gold" : "text-graphite/70"}`}>{eyebrow}</p>}
        <h2 className={`font-display text-[2.4rem] leading-[1.02] sm:text-5xl lg:text-[3.6rem] ${onDark ? "text-white" : "text-midnight"}`}>
          {title}
        </h2>
        {text && (
          <p className={`mt-5 max-w-xl text-base leading-relaxed sm:text-lg ${align === "center" ? "mx-auto" : ""} ${onDark ? "text-white/70" : "text-graphite/75"}`}>
            {text}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </Reveal>
  );
}
