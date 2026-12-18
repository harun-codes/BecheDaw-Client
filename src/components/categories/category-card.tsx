
"use client";

import { useState } from "react";
import Link from "next/link";
import type { Category } from "@/hooks/use-categories";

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

export default function CategoryCard({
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
