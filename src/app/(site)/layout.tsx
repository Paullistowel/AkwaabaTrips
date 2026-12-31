import { SiteHeader } from "@/components/layout/SiteHeader";
import { ChatWidget } from "@/components/assistant/ChatWidget";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { ScrollMotion } from "@/components/layout/ScrollMotion";
import { SiteFooter } from "@/components/layout/SiteFooter";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <CookieConsent />
      <ChatWidget />
      <ScrollMotion />
    </>
  );
}
