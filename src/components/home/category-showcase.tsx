
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api"
).replace(/\/$/, "");

type Category = {
  _id: string;
  name: string;
  description?: string;
  image?: string;
};

type CategoryResponse = {
  success: boolean;
  count: number;
  categories: Category[];
  message?: string;
};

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

function CategoryCard({
  category
}: {
  category: Category;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  const imageUrl = category.image?.trim();

  return (
    <Link
      href={`/listings?categoryId=${encodeURIComponent(category._id)}`}
      aria-label={`Browse ${category.name} listings`}
      className="group overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#075e46]/30 hover:shadow-xl hover:shadow-[#075e46]/10"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-[#e8fff2]">

        {imageUrl && !imageFailed ? (
          <img
            src={imageUrl}
            alt={category.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#e8fff2] to-[#c8e9d9]">
            <span className="text-7xl font-extrabold text-[#075e46]/30">
              {category.name.charAt(0).toUpperCase()}
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

        <span className="absolute bottom-3 left-3 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#075e46] shadow-sm">
          Explore
        </span>

      </div>

      <div className="p-4 sm:p-5">

        <h3 className="truncate text-base font-bold text-gray-900 transition-colors group-hover:text-[#075e46] sm:text-lg">
          {category.name}
        </h3>

        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-gray-600">
          {category.description?.trim() ||
            `Discover great finds in ${category.name}.`}
        </p>

        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">

          <span className="text-sm font-semibold text-[#075e46]">
            Browse Category
          </span>

          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e8fff2] text-[#075e46] transition-colors group-hover:bg-[#075e46] group-hover:text-white">
            <ArrowIcon />
          </span>

        </div>

      </div>
    </Link>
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
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/categories`,
        {
          method: "GET",
          cache: "no-store",
          headers: {
            Accept: "application/json"
          }
        }
      );

      const result = await response.json().catch(() => null) as
        | CategoryResponse
        | null;

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || "Unable to load categories."
        );
      }

      setCategories(
        Array.isArray(result.categories)
          ? result.categories.filter(
              (category) =>
                typeof category._id === "string" &&
                typeof category.name === "string"
            )
          : []
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading categories."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadCategories();
  }, [loadCategories]);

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
            href="/listings"
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#075e46]/20 bg-white px-5 py-3 text-sm font-semibold text-[#075e46] transition hover:bg-[#075e46] hover:text-white"
          >
            View All Listings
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
              onClick={() => void loadCategories()}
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

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e8fff2] text-3xl font-bold text-[#075e46]">
              B
            </div>

            <h3 className="mt-5 text-xl font-bold text-gray-900">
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
