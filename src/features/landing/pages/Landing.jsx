import { Footer } from "../sections/Footer";
import { ContactSection } from "../sections/ContactSection";
import { PricingSection } from "../sections/PricingSection";
import { Header } from "../sections/Header";
import { HeroSection } from "../sections/HeroSection";
import { FeaturesSection } from "../sections/FeaturesSection";
import { HowItWorksSection } from "../sections/HowItWorksSection";
import { ProductPreviewSection } from "../sections/ProductPreviewSection";
import { FaqSection } from "../sections/FaqSection";
// import { TestimonialsSection } from "../sections/TestimonialsSection";

export default function Landing() {
  const scrollToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const navActions = {
    scrollToInit: () => scrollToSection("hero-section"),
    scrollToAboutUs: () => scrollToSection("about-us"),
    scrollToContact: () => scrollToSection("contact"),
    scrollToPrice: () => scrollToSection("price"),
  };

  return (
    <div className="relative min-h-screen bg-slate-950 text-slate-100 overflow-x-hidden selection:bg-indigo-500/30 selection:text-indigo-200">
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-125 w-225 rounded-full bg-indigo-600/15 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>
      <Header {...navActions} />
      <main className="relative z-10">
        <HeroSection />
        <FeaturesSection />
        <HowItWorksSection />
        <ProductPreviewSection />
        {/* <TestimonialsSection /> DESCOMENTAR CUANDO HAYAN TESTIMONIOS EN BD (POR TENANT) */}
        <PricingSection scrollToContact={navActions.scrollToContact} />
        <FaqSection />
        <ContactSection />
      </main>

      <Footer {...navActions} />
    </div>
  );
}
