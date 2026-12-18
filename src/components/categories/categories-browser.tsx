
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useCategories } from "@/hooks/use-categories";
import CategoryCard from "@/components/categories/category-card";

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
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

export default function CategoriesBrowser() {
  const [search, setSearch] = useState("");

  const {
    categories,
    loading,
    error,
    reload
  } = useCategories();

  const filteredCategories = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return categories;
    }

    return categories.filter((category) => {
      const searchableText = [
        category.name,
        category.description ?? ""
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [categories, search]);

  return (
    <main className="min-h-screen bg-[#f7faf8]">

      <section className="border-b border-[#dcebe2] bg-white">

        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">

          <nav
            aria-label="Breadcrumb"
            className="mb-7 flex items-center gap-2 text-sm text-gray-500"
          >
            <Link
              href="/"
              className="transition hover:text-[#075e46]"
            >
              Home
            </Link>

            <span>/</span>

            <span className="font-semibold text-[#075e46]">
              Categories
            </span>
          </nav>

          <div className="max-w-3xl">

            <span className="inline-flex items-center gap-2 rounded-full border border-[#cce8da] bg-[#e8fff2] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#075e46]">
              <span className="h-2 w-2 rounded-full bg-[#075e46]" />
              Explore Marketplace
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
              Browse All{" "}
              <span className="text-[#075e46]">
                Categories
              </span>
            </h1>

            <p className="mt-4 text-sm leading-7 text-gray-600 sm:text-base">
              Explore our marketplace categories and discover
              great pre-owned products. Find what you need
              from your community.
            </p>

          </div>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="relative w-full sm:max-w-md">

              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
                <SearchIcon />
              </span>

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search categories..."
                aria-label="Search categories"
                className="h-12 w-full rounded-xl border border-gray-200 bg-[#fafcfb] pl-12 pr-12 text-sm text-gray-900 outline-none transition placeholder:text-gray-500 focus:border-[#075e46] focus:bg-white focus:ring-4 focus:ring-[#075e46]/10"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
                >
                  ×
                </button>
              )}

            </div>

            <div className="text-sm text-gray-600">
              {loading
                ? "Loading categories..."
                : `Showing ${filteredCategories.length} of ${categories.length} categories`}
            </div>

          </div>

        </div>

      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center"
          >
            <h2 className="text-lg font-bold text-red-800">
              Unable to Load Categories
            </h2>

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
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <CategorySkeleton key={index} />
            ))}
          </div>
        )}

        {!error && !loading && filteredCategories.length > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {filteredCategories.map((category) => (
              <CategoryCard
                key={category._id}
                category={category}
              />
            ))}
          </div>
        )}

        {!error && !loading && filteredCategories.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#b9ddce] bg-white px-5 py-16 text-center">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e8fff2] text-[#075e46]">
              <SearchIcon />
            </div>

            <h2 className="mt-5 text-xl font-bold text-gray-900">
              {search.trim()
                ? "No Matching Categories Found"
                : "No Categories Available"}
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-600">
              {search.trim()
                ? "Try another search term to find the category you are looking for."
                : "Categories will appear here when they become available."}
            </p>

            {search.trim() && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-5 rounded-xl bg-[#075e46] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#064b39]"
              >
                Clear Search
              </button>
            )}

          </div>
        )}

      </section>

    </main>
  );
}
