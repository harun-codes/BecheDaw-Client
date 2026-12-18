
"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import BrowseListings from "@/components/listings/browse-listings";

function ListingsPageContent() {
  const searchParams = useSearchParams();

  return (
    <BrowseListings
      key={searchParams.toString()}
      initialSearch={searchParams.get("search") ?? ""}
      initialCategoryId={searchParams.get("categoryId") ?? ""}
    />
  );
}

function ListingsLoading() {
  return (
    <main className="flex min-h-[60vh] items-center justify-center bg-[#f7faf8]">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#e8fff2] border-t-[#075e46]" />
        <p className="mt-4 text-sm font-medium text-gray-600">
          Loading marketplace...
        </p>
      </div>
    </main>
  );
}

export default function ListingsPage() {
  return (
    <Suspense fallback={<ListingsLoading />}>
      <ListingsPageContent />
    </Suspense>
  );
}
