
import HeroSection from "@/components/home/hero-section";
import CategoryShowcase from "@/components/home/category-showcase";

import {
  FeaturedListings,
  HowItWorksSection,
  WhyChooseSection,
  TestimonialsSection,
  SellCTASection
} from "@/components/home/marketplace-sections";

export default function Home() {
  return (
    <main className="min-h-screen bg-white">

      <HeroSection />

      <FeaturedListings />

      <CategoryShowcase />

      <HowItWorksSection />

      <WhyChooseSection />

      <TestimonialsSection />

      <SellCTASection />

    </main>
  );
}
