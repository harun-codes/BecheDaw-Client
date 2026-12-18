
import type { Metadata } from "next";
import AboutPage from "@/components/about/about-page";

export const metadata: Metadata = {
  title: "About Us | Bechedaw.com",
  description:
    "Learn about Bechedaw.com, our mission, vision and commitment to building a community-focused marketplace."
};

export default function AboutRoute() {
  return <AboutPage />;
}
