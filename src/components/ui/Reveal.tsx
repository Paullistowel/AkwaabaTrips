import type { ReactNode } from "react";

/** Rises into view on scroll. The movement itself is handled by ScrollMotion. */
export function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  return <div data-motion="rise" data-delay={delay * 1000} className={className}>{children}</div>;
}
