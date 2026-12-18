import HeroSection from "@/components/home/hero-section";
import CategoryShowcase from "@/components/home/category-showcase";
// import FeaturedListings from "@/components/home/featured-listings";
// import AboutSection from "@/components/home/about-section";

export default function Home() {
  return (
    <main className="min-h-screen bg-white">
      <HeroSection />
      <CategoryShowcase />
      {/* <FeaturedListings /> */}
      {/* <AboutSection /> */}
    </main>
  );
}