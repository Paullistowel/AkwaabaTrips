import { SiteHeader } from "@/components/layout/SiteHeader";
import { ScrollMotion } from "@/components/layout/ScrollMotion";
import { SiteFooter } from "@/components/layout/SiteFooter";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter />
      <ScrollMotion />
    </>
  );
}
