import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSections } from "@/components/page/LegalPage";

export const metadata: Metadata = { title: "Terms & Conditions", description: "How requests, quotations and bookings with Akwaaba Trips work." };

/** Describes how booking works today. Payment, change and refund terms must come from the business, reviewed by a lawyer. */
export default function TermsPage() {
  return (
    <LegalPage title="Terms & conditions" intro="How requests, quotations and bookings work when you use this website.">
      <LegalSections items={[
        { title: "A request is not a booking", body: <p>Sending a form gives you a reference, not a reservation. A booking exists only when our team has checked it and its status is Confirmed. You can <Link href="/account">check the status</Link> at any time.</p> },
        { title: "Rates", body: <p>Rates are on request. We check the current rate for your dates and send you a quotation. Nothing is booked until you accept it.</p> },
        { title: "Payment", body: <p>Payment is agreed directly with our team. The website never asks for card or mobile money details.</p> },
        { title: "Flights", body: <p>We help with domestic flights within Ghana. Schedules, seats, fares and baggage rules are set by the airline and can change. International flights are currently unavailable.</p> },
        { title: "Hotels and apartments", body: <p>Rooms, check-in times and house rules are set by the property. A listing here does not mean the property is our partner. Entries marked as samples are examples, not real properties.</p> },
        { title: "Parties and events", body: <p>Events are possible only where the owner has agreed to them, with the capacity, cost and rules settled first.</p> },
        { title: "Transfers", body: <p>Vehicle photos show a typical model in each category. We confirm the vehicle and driver with your booking.</p> },
        { title: "Changes and cancellations", body: <p>These depend on the airline, property or driver. We tell you the conditions with your quotation. To change or cancel, <Link href="/contact">contact us</Link> with your reference.</p> },
      ]} />
    </LegalPage>
  );
}
