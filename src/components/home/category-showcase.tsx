
"use client";

import Link from "next/link";
import { useCategories } from "@/hooks/use-categories";
import CategoryCard from "@/components/categories/category-card";

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function CategorySkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="aspect-[4/3] animate-pulse bg-gray-200" />

      <div className="space-y-3 p-5">
        <div className="h-5 w-3/4 animate-pulse rounded bg-gray-200" />
        <div className="h-4 w-full animate-pulse rounded bg-gray-100" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-gray-100" />
        <div className="mt-4 h-9 animate-pulse rounded bg-gray-100" />
      </div>
    </div>
  );
}

export default function CategoryShowcase() {
  const {
    categories,
    loading,
    error,
    reload
  } = useCategories();

  return (
    <section
      id="categories"
      className="bg-[#f7faf8] py-14 sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <div className="mb-9 flex flex-col justify-between gap-5 sm:mb-12 sm:flex-row sm:items-end">

          <div className="max-w-2xl">

            <span className="inline-flex items-center gap-2 rounded-full border border-[#cce8da] bg-[#e8fff2] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#075e46]">
              <span className="h-2 w-2 rounded-full bg-[#075e46]" />
              Explore Marketplace
            </span>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
              Explore Popular{" "}
              <span className="text-[#075e46]">
                Categories
              </span>
            </h2>

            <p className="mt-3 text-sm leading-7 text-gray-600 sm:text-base">
              Find exactly what you are looking for.
              Explore different categories and discover
              great pre-owned products in your community.
            </p>

          </div>

          <Link
            href="/categories"
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#075e46]/20 bg-white px-5 py-3 text-sm font-semibold text-[#075e46] transition hover:bg-[#075e46] hover:text-white"
          >
            View All Categories
            <ArrowIcon />
          </Link>

        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center"
          >
            <h3 className="font-bold text-red-800">
              Unable to Load Categories
            </h3>

            <p className="mt-2 text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={() => void reload()}
              className="mt-5 rounded-xl bg-[#075e46] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#064b39]"
            >
              Try Again
            </button>
          </div>
        )}

        {!error && loading && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <CategorySkeleton key={index} />
            ))}
          </div>
        )}

        {!error && !loading && categories.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#b9ddce] bg-white px-5 py-16 text-center">

            <h3 className="text-xl font-bold text-gray-900">
              No Categories Available Yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-600">
              Categories will appear here when they
              become available in the marketplace.
            </p>

          </div>
        )}

        {!error && !loading && categories.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-6">
            {categories.map((category) => (
              <CategoryCard
                key={category._id}
                category={category}
              />
            ))}
          </div>
        )}

      </div>
    </section>
  );
}
