import type { ComponentProps } from "react";
import { searchOptions } from "@/lib/server/catalog";
import { BookingPanel } from "./BookingPanel";

/** Booking panel with its options loaded from the database. */
export async function BookingSearch(props: Omit<ComponentProps<typeof BookingPanel>, "options">) {
  return <BookingPanel options={await searchOptions()} {...props} />;
}
