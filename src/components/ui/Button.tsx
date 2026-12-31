import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "gold" | "navy" | "outline-light" | "outline-dark" | "text-light" | "text-dark";
type Size = "md" | "lg";

const base =
  "group inline-flex items-center justify-center gap-2.5 rounded-full font-semibold tracking-[0.01em] transition-all duration-300 ease-premium disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-3";

const variants: Record<Variant, string> = {
  gold: "sheen bg-gold text-midnight hover:bg-gold-warm shadow-[0_8px_24px_-12px_rgba(233,185,75,0.65)]",
  navy: "bg-midnight text-white hover:bg-graphite",
  "outline-light": "border border-white/35 text-white hover:border-gold-warm hover:text-gold-warm backdrop-blur-[2px]",
  "outline-dark": "border border-midnight/20 text-midnight hover:border-midnight hover:bg-midnight hover:text-white",
  "text-light": "px-0! text-white hover:text-gold-warm",
  "text-dark": "px-0! text-midnight hover:text-graphite",
};

const sizes: Record<Size, string> = {
  md: "h-11 px-5 text-sm",
  lg: "h-13 px-7 text-[0.95rem]",
};

export function buttonClass(variant: Variant = "gold", size: Size = "md", extra = "") {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}

type Common = { variant?: Variant; size?: Size; children: ReactNode; className?: string };

export function ButtonLink({ variant, size, className, children, ...rest }: Common & ComponentProps<typeof Link>) {
  return (
    <Link className={buttonClass(variant, size, className)} {...rest}>
      {children}
    </Link>
  );
}

export function Button({
  variant,
  size,
  className,
  children,
  loading,
  ...rest
}: Common & ComponentProps<"button"> & { loading?: boolean }) {
  return (
    <button className={buttonClass(variant, size, className)} disabled={loading || rest.disabled} aria-busy={loading} {...rest}>
      {loading && <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden />}
      {children}
    </button>
  );
}
