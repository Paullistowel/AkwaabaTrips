"use client";

import { useSyncExternalStore } from "react";

/** The visitor's cookie choice. Optional storage or scripts may only run when it is "all". */
export type Consent = "all" | "essential";
const NAME = "at_consent";
const MAX_AGE = 180 * 86_400;
const listeners = new Set<() => void>();

export function readConsent(): Consent | null {
  const v = document.cookie.match(/(?:^|; )at_consent=(\w+)/)?.[1];
  return v === "all" || v === "essential" ? v : null;
}
export function saveConsent(value: Consent) {
  document.cookie = `${NAME}=${value}; path=/; max-age=${MAX_AGE}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => (listeners.add(l), () => void listeners.delete(l));

/** undefined while the page loads, null when the visitor hasn't chosen yet. */
export const useConsent = () => useSyncExternalStore<Consent | null | undefined>(subscribe, readConsent, () => undefined);
