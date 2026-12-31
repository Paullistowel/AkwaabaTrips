import type { Metadata } from "next";
import { CookieSettings } from "@/components/layout/CookieConsent";
import { LegalPage } from "@/components/page/LegalPage";
import { buttonClass } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Cookies", description: "The cookies and browser storage used on the Akwaaba Trips website." };

const stored = [
  ["at_consent", "Remembers the cookie choice you made.", "Essential", "180 days"],
  ["at_session", "Keeps our staff signed in to the dashboard. Visitors never receive it.", "Essential", "Until sign-out or expiry"],
  ["at_chat", "Keeps your chat with the assistant in this browser so you can continue it later.", "Only if you accept", "30 days after your last message"],
];

/** Describes what the code does today. Update it whenever a cookie, script or stored value is added. */
export default function CookiesPage() {
  return (
    <LegalPage title="Cookies" intro="This website stores very little in your browser. There are no advertising, analytics or social media cookies.">
        <dl className="mt-10 divide-y divide-midnight/10 border-y border-midnight/10">
          {stored.map(([name, use, type, time]) => (
            <div key={name} className="grid gap-1 py-5 sm:grid-cols-[9rem_1fr] sm:gap-6">
              <dt className="font-mono text-sm font-bold text-midnight">{name}</dt>
              <dd>{use}<span className="mt-1 block text-sm text-graphite/80">{type}. Kept: {time}.</span></dd>
            </div>
          ))}
        </dl>
        <CookieSettings className={buttonClass("navy", "md", "mt-8")} />
        <h2 id="assistant" className="mt-14 scroll-mt-28 font-display text-3xl text-midnight">Questions you ask the assistant</h2>
        <p className="mt-4 leading-relaxed">The assistant uses Claude, an AI service from Anthropic. When you type a question, your recent messages in that chat and the page you are on are sent to Anthropic to write the answer. If you give a booking reference and email address, they are used to look up that booking. We don&apos;t save conversations on our server.</p>
        <p className="mt-4 leading-relaxed">Please don&apos;t type passwords, card details or ID numbers. The suggested questions are answered on this website and aren&apos;t sent anywhere, unless you type a question afterwards in the same chat.</p>
    </LegalPage>
  );
}
