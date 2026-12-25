import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { AgentWidgetLazy as AgentWidget } from "@/components/ui/AgentWidgetLazy";
import { BackToTop } from "@/components/ui/BackToTop";
import { PageTransition } from "@/components/layout/PageTransition";
import { MobileActionBar } from "@/components/layout/MobileActionBar";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Navbar />
      <PageTransition>
        <main id="main-content" className="relative z-10">{children}</main>
      </PageTransition>
      <Footer />
      {/* Room under the footer for the phone action bar */}
      <div aria-hidden className="md:hidden h-[calc(70px+env(safe-area-inset-bottom))] bg-[var(--surface)]" />
      <MobileActionBar />
      <AgentWidget />
      <BackToTop />
    </>
  );
}
