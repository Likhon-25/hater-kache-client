import { Hero } from "@/components/hero";
import { CategorySection } from "@/components/category-section";
import { FeaturedServices } from "@/components/featured-services";
import { HowItWorks } from "@/components/how-it-works";
import { PopularCategories } from "@/components/popular-categories";

export default function Home() {
  return (
    <>
      <Hero />
      <CategorySection />
      <FeaturedServices />
      <HowItWorks />
      <PopularCategories />
    </>
  );
}
