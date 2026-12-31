import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, LegalSections } from "@/components/page/LegalPage";

export const metadata: Metadata = { title: "Privacy Policy", description: "What Akwaaba Trips does with the details you send through this website." };

/** Describes what the website does today. Update it when that changes, and have it reviewed by a lawyer before launch. */
export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" intro="What we collect when you use this website, and what we use it for.">
      <LegalSections items={[
        { title: "What you give us", body: <p>When you send a request we store your name, email address, phone number, how you&apos;d like to be contacted, and the trip details you enter: dates, places, number of travellers and any message.</p> },
        { title: "What we use it for", body: <p>To check availability, prepare a quotation, contact you about your request and keep a record of your booking. You agree to this when you tick the box on the form.</p> },
        { title: "Who else sees it", body: <p>To arrange a booking we pass the details it needs to the airline, hotel, apartment owner or driver involved. The website and its database run on hosting services that store the information for us.</p> },
        { title: "The assistant", body: <p>Questions you type into the &ldquo;Ask us&rdquo; chat are answered by Claude, an AI service from Anthropic. <Link href="/legal/cookies#assistant">What is sent and what isn&apos;t</Link>.</p> },
        { title: "Payments", body: <p>This website doesn&apos;t take payments. Please don&apos;t send card details through any form or the chat.</p> },
        { title: "Cookies", body: <p>There are no advertising or tracking cookies. See the <Link href="/legal/cookies">full list of what is stored</Link>.</p> },
        { title: "Your details, your choice", body: <p>To see the details we hold about you, correct them or ask us to delete them, <Link href="/contact">contact us</Link> with your booking reference.</p> },
      ]} />
    </LegalPage>
  );
}
