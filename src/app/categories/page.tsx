
import type { Metadata } from "next";
import CategoriesBrowser from "@/components/categories/categories-browser";

export const metadata: Metadata = {
  title: "Browse Categories | Bechedaw.com",
  description:
    "Explore all marketplace categories on Bechedaw.com and discover great pre-owned products."
};

export default function CategoriesPage() {
  return <CategoriesBrowser />;
}
