"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import WishlistButton from "@/components/listings/wishlist-button";
import ShareProduct from "@/components/listings/share-product";
import { History, Trash2 } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api"
).replace(/\/$/, "");

type ListingImage = string | { url?: string };

type Seller = {
  name?: string;
  profileImage?: string;
  businessName?: string;
};

type Listing = {
  _id: string;
  title: string;
  description?: string;
  images?: ListingImage[];
  price: number | string;
  categoryId?: string;
  category?: {
    name?: string;
    image?: string;
  };
  condition?: string;
  location?: string;
  sellerId?: string;
  seller?: Seller;
  status: string;
  isFeatured?: boolean;
  views?: number;
  createdAt?: string;
};

type ListingDetailsResponse = {
  success: boolean;
  listing?: Listing;
  statistics?: {
    ordersCount: number;
  };
  message?: string;
};

type RelatedListingsResponse = {
  success: boolean;
  listings?: Listing[];
  message?: string;
};

const formatPrice = (price: number | string) => {
  const amount = Number(price);

  if (!Number.isFinite(amount)) return "Price unavailable";

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);
};

const getImageUrl = (image?: ListingImage) => {
  if (typeof image === "string") return image;
  return image?.url ?? "";
};

const getConditionLabel = (condition?: string) => {
  const conditions: Record<string, string> = {
    new: "Brand New",
    "like-new": "Like New",
    used: "Used",
    refurbished: "Refurbished",
  };

  return conditions[condition ?? ""] ?? "Pre-owned";
};

const formatDate = (date?: string) => {
  if (!date) return "Date unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Date unavailable";

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

type IconName =
  | "arrow-left"
  | "map-pin"
  | "eye"
  | "calendar"
  | "package"
  | "user"
  | "shopping-bag";

function Icon({
  name,
  className = "h-5 w-5",
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {name === "arrow-left" && (
        <>
          <path d="M19 12H5" />
          <path d="m12 19-7-7 7-7" />
        </>
      )}

      {name === "map-pin" && (
        <>
          <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.5" />
        </>
      )}

      {name === "eye" && (
        <>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      )}

      {name === "calendar" && (
        <>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </>
      )}

      {name === "package" && (
        <>
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="M3 8v9l9 5 9-5V8" />
          <path d="M12 13v9M7.5 5.5l9 5" />
        </>
      )}

      {name === "user" && (
        <>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21a8 8 0 0 1 16 0" />
        </>
      )}

      {name === "shopping-bag" && (
        <>
          <path d="M5 8h14l1 13H4L5 8Z" />
          <path d="M9 9V6a3 3 0 0 1 6 0v3" />
        </>
      )}
    </svg>
  );
}

function DetailsSkeleton() {
  return (
    <main className="min-h-screen bg-[#f7faf8]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="h-5 w-52 animate-pulse rounded bg-gray-200" />

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="aspect-[4/3] animate-pulse rounded-3xl bg-gray-200" />
            <div className="h-20 animate-pulse rounded-2xl bg-gray-200" />
          </div>

          <div className="space-y-5">
            <div className="h-6 w-28 animate-pulse rounded bg-gray-200" />
            <div className="h-10 w-3/4 animate-pulse rounded bg-gray-200" />
            <div className="h-12 w-1/2 animate-pulse rounded bg-gray-200" />
            <div className="h-36 animate-pulse rounded-2xl bg-gray-200" />
            <div className="h-14 animate-pulse rounded-xl bg-gray-200" />
          </div>
        </div>
      </div>
    </main>
  );
}

function RelatedListingCard({ listing }: { listing: Listing }) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageUrl = getImageUrl(listing.images?.[0]);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#075e46]/30 hover:shadow-xl hover:shadow-[#075e46]/10">
      <Link
        href={`/listings/${listing._id}`}
        aria-label={`View ${listing.title}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[#e8fff2]"
      >
        {imageUrl && !imageFailed ? (
          <img
            src={imageUrl}
            alt={listing.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#e8fff2] to-[#c8e9d9]">
            <span className="text-6xl font-extrabold text-[#075e46]/30">
              {listing.title.charAt(0).toUpperCase()}
            </span>
          </div>
        )}

        {listing.isFeatured && (
          <span className="absolute left-3 top-3 rounded-full bg-[#075e46] px-3 py-1.5 text-[11px] font-bold text-white shadow-sm">
            Featured
          </span>
        )}

        <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-bold text-[#075e46] shadow-sm">
          {getConditionLabel(listing.condition)}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="truncate text-xs font-semibold text-[#075e46]">
            {listing.category?.name ?? "Other"}
          </span>

          <span className="shrink-0 text-sm font-extrabold text-[#075e46]">
            {formatPrice(listing.price)}
          </span>
        </div>

        <Link href={`/listings/${listing._id}`} className="mt-3">
          <h3 className="line-clamp-2 min-h-12 text-sm font-bold leading-6 text-gray-900 transition-colors group-hover:text-[#075e46]">
            {listing.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-gray-500">
          {listing.description?.trim() || "Discover more about this product."}
        </p>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-gray-100 pt-3">
          <span className="flex min-w-0 items-center gap-1.5 truncate text-xs text-gray-500">
            <Icon name="map-pin" className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">
              {listing.location || "Location unavailable"}
            </span>
          </span>

          <Link
            href={`/listings/${listing._id}`}
            className="inline-flex shrink-0 items-center rounded-lg bg-[#e8fff2] px-3 py-2 text-xs font-bold text-[#075e46] transition-colors hover:bg-[#075e46] hover:text-white"
          >
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}

function RecentlyViewedProducts({
  listing
}: {
  listing: Listing;
}) {
  const { data, isPending, error } = useAuth();

  if (isPending || error) {
    return null;
  }

  const accountId = data?.user?.id ?? "guest";

  return (
    <RecentlyViewedHistory
      key={`${accountId}-${listing._id}`}
      listing={listing}
      storageKey={`bechedaw-recently-viewed-v1-${accountId}`}
    />
  );
}

function RecentlyViewedHistory({
  listing,
  storageKey
}: {
  listing: Listing;
  storageKey: string;
}) {
  const [products, setProducts] = useState<Listing[]>([]);

  useEffect(() => {
    let frame = 0;

    try {
      const stored = sessionStorage.getItem(storageKey);

      let parsed: unknown = [];

      try {
        parsed = stored ? JSON.parse(stored) : [];
      } catch {
        parsed = [];
      }

      const previous: Listing[] = Array.isArray(parsed)
        ? parsed.filter(
            (item: unknown): item is Listing => {
              if (!item || typeof item !== "object") {
                return false;
              }

              const product = item as Partial<Listing>;

              return (
                typeof product._id === "string" &&
                /^[a-f\d]{24}$/i.test(product._id) &&
                typeof product.title === "string" &&
                typeof product.status === "string" &&
                typeof product.price === "number" &&
                Number.isFinite(product.price) &&
                Array.isArray(product.images) &&
                product.images.every(
                  (image) => typeof image === "string"
                ) &&
                typeof product.description === "string" &&
                typeof product.location === "string" &&
                typeof product.condition === "string" &&
                typeof product.category?.name === "string"
              );
            }
          )
        : [];

      const uniqueProducts = Array.from(
        new Map(
          previous
            .filter((item) => item._id !== listing._id)
            .map((item) => [item._id, item])
        ).values()
      ).slice(0, 4);

      frame = window.requestAnimationFrame(() => {
        setProducts(uniqueProducts);
      });

      const currentProduct: Listing = {
        _id: listing._id,
        title: listing.title,
        price: Number(listing.price),
        description: listing.description?.slice(0, 200) ?? "",
        images: (listing.images ?? [])
          .slice(0, 1)
          .map(getImageUrl)
          .filter(Boolean),
        location: listing.location ?? "",
        condition: listing.condition ?? "",
        category: {
          name: listing.category?.name ?? "Other"
        },
        status: listing.status,
        isFeatured: Boolean(listing.isFeatured)
      };

      const updatedHistory = [
        currentProduct,
        ...uniqueProducts
      ].slice(0, 5);

      sessionStorage.setItem(
        storageKey,
        JSON.stringify(updatedHistory)
      );
    } catch {
      console.warn("Recently viewed history is unavailable.");
    }

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [listing, storageKey]);

  function clearHistory() {
    try {
      sessionStorage.removeItem(storageKey);
      setProducts([]);
    } catch {
      console.warn("Unable to clear browsing history.");
    }
  }

  if (!products.length) {
    return null;
  }

  return (
    <section
      aria-labelledby="recently-viewed-heading"
      className="mt-12 border-t border-[#e2eee7] pt-10 sm:mt-16 sm:pt-12"
    >
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#cce8da] bg-[#e8fff2] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#075e46]">
            <History size={15} />
            Browsing History
          </span>

          <h2
            id="recently-viewed-heading"
            className="mt-3 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl"
          >
            Recently{" "}
            <span className="text-[#075e46]">
              Viewed Products
            </span>
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Take another look at products you recently explored.
          </p>
        </div>

        <button
          type="button"
          onClick={clearHistory}
          className="inline-flex w-fit cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 size={16} />
          Clear History
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product) => (
          <RelatedListingCard
            key={product._id}
            listing={product}
          />
        ))}
      </div>
    </section>
  );
}


function ListingDetailsContent({ listingId }: { listingId: string }) {
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState(0);
  const [imageError, setImageError] = useState(false);
  const [relatedListings, setRelatedListings] = useState<Listing[]>([]);

  useEffect(() => {
    const controller = new AbortController();

    const loadListing = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/listings/${encodeURIComponent(listingId)}`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
            headers: {
              Accept: "application/json",
            },
          },
        );

        const result = (await response
          .json()
          .catch(() => null)) as ListingDetailsResponse | null;

        if (!response.ok || !result?.success || !result.listing) {
          throw new Error(result?.message || "Unable to load product details.");
        }

        setListing(result.listing);
        setSelectedImage(0);
        setImageError(false);
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading this product.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadListing();

    return () => controller.abort();
  }, [listingId]);

  useEffect(() => {
    if (!listing?._id || !listing.categoryId) {
      return;
    }

    const controller = new AbortController();

    const loadRelatedListings = async () => {
      try {
        const params = new URLSearchParams({
          categoryId: listing.categoryId as string,
          limit: "5",
          sort: "newest",
        });

        const response = await fetch(
          `${API_BASE_URL}/listings?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
            headers: {
              Accept: "application/json",
            },
          },
        );

        const result = (await response
          .json()
          .catch(() => null)) as RelatedListingsResponse | null;

        if (!response.ok || !result?.success) {
          throw new Error(
            result?.message || "Unable to load related listings.",
          );
        }

        const related = Array.isArray(result.listings)
          ? result.listings
              .filter((item) => item._id !== listing._id)
              .slice(0, 4)
          : [];

        setRelatedListings(related);
      } catch {
        if (!controller.signal.aborted) {
          setRelatedListings([]);
        }
      }
    };

    void loadRelatedListings();

    return () => controller.abort();
  }, [listing?._id, listing?.categoryId]);

  if (loading) {
    return <DetailsSkeleton />;
  }

  if (error || !listing) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7faf8] px-4">
        <div className="w-full max-w-lg rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-2xl text-red-600">
            !
          </div>

          <h1 className="mt-5 text-2xl font-extrabold text-gray-900">
            Unable to Load Product
          </h1>

          <p className="mt-3 text-sm leading-6 text-gray-500">
            {error || "This listing could not be found."}
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl bg-[#075e46] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#064b39]"
            >
              Try Again
            </button>

            <Link
              href="/listings"
              className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-bold text-gray-700 transition hover:border-[#075e46] hover:text-[#075e46]"
            >
              Browse Listings
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const images = (listing.images ?? []).map(getImageUrl).filter(Boolean);

  const activeImage = images[selectedImage] ?? "";

  const sellerName =
    listing.seller?.businessName?.trim() ||
    listing.seller?.name?.trim() ||
    "Community Seller";

  const isSold = listing.status === "sold";

  return (
    <main className="min-h-screen bg-[#f7faf8]">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
        <nav className="mb-7 flex flex-wrap items-center gap-2 text-sm text-gray-500">
          <Link href="/" className="transition hover:text-[#075e46]">
            Home
          </Link>

          <span>/</span>

          <Link href="/listings" className="transition hover:text-[#075e46]">
            Browse Listings
          </Link>

          <span>/</span>

          <span className="max-w-[200px] truncate font-semibold text-[#075e46]">
            {listing.title}
          </span>
        </nav>

        <Link
          href="/listings"
          className="mb-7 inline-flex items-center gap-2 text-sm font-bold text-[#075e46] transition hover:gap-3"
        >
          <Icon name="arrow-left" className="h-4 w-4" />
          Back to Listings
        </Link>

        <div className="grid items-start gap-8 lg:grid-cols-[1.08fr_0.92fr]">
          <div className="min-w-0">
            <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white p-3 shadow-sm sm:p-4">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#e8fff2]">
                {activeImage && !imageError ? (
                  <img
                    src={activeImage}
                    alt={listing.title}
                    className="h-full w-full object-contain"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#e8fff2] to-[#c8e9d9]">
                    <span className="text-8xl font-extrabold text-[#075e46]/30">
                      {listing.title.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}

                {listing.isFeatured && (
                  <span className="absolute left-4 top-4 rounded-full bg-[#075e46] px-4 py-2 text-xs font-bold text-white shadow">
                    Featured Listing
                  </span>
                )}

                {isSold && (
                  <span className="absolute right-4 top-4 rounded-full bg-red-600 px-4 py-2 text-xs font-bold text-white shadow">
                    Sold
                  </span>
                )}
              </div>

              {images.length > 1 && (
                <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
                  {images.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => {
                        setSelectedImage(index);
                        setImageError(false);
                      }}
                      aria-label={`View product image ${index + 1}`}
                      aria-pressed={selectedImage === index}
                      className={`aspect-square overflow-hidden rounded-xl border-2 bg-[#e8fff2] transition ${
                        selectedImage === index
                          ? "border-[#075e46]"
                          : "border-transparent hover:border-[#b5d9c8]"
                      }`}
                    >
                      <img
                        src={image}
                        alt={`${listing.title} image ${index + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </section>

            <section className="mt-7 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8fff2] text-[#075e46]">
                  <Icon name="package" className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="text-xl font-extrabold text-gray-900">
                    Product Description
                  </h2>
                  <p className="mt-1 text-xs text-gray-400">
                    Complete product information
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-gray-100 pt-6">
                <p className="whitespace-pre-line text-sm leading-8 text-gray-600">
                  {listing.description?.trim() ||
                    "No product description has been provided by the seller."}
                </p>
              </div>
            </section>
          </div>

          <aside className="space-y-6">
            <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#e8fff2] px-3 py-1.5 text-xs font-bold text-[#075e46]">
                  {listing.category?.name ?? "Other"}
                </span>

                <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-bold text-gray-600">
                  {getConditionLabel(listing.condition)}
                </span>
              </div>

              <h1 className="mt-5 text-2xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-3xl">
                {listing.title}
              </h1>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1.5">
                  <Icon name="eye" className="h-4 w-4" />
                  {listing.views ?? 0} views
                </span>

                <span className="flex items-center gap-1.5">
                  <Icon name="calendar" className="h-4 w-4" />
                  {formatDate(listing.createdAt)}
                </span>
              </div>

              <div className="mt-7 rounded-2xl bg-[#f0f8f3] p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                  Asking Price
                </p>

                <p className="mt-2 text-3xl font-extrabold tracking-tight text-[#075e46] sm:text-4xl">
                  {formatPrice(listing.price)}
                </p>
              </div>

              <div className="mt-7">
                <h2 className="mb-4 text-sm font-extrabold text-gray-900">
                  Product Information
                </h2>

                <div className="divide-y divide-gray-100">
                  <div className="flex items-center justify-between gap-3 py-3">
                    <span className="text-sm text-gray-500">Condition</span>
                    <span className="text-sm font-bold text-gray-800">
                      {getConditionLabel(listing.condition)}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 py-3">
                    <span className="text-sm text-gray-500">Category</span>
                    <span className="text-sm font-bold text-gray-800">
                      {listing.category?.name ?? "Other"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 py-3">
                    <span className="text-sm text-gray-500">Availability</span>
                    <span
                      className={`text-sm font-bold ${
                        isSold ? "text-red-600" : "text-[#075e46]"
                      }`}
                    >
                      {isSold ? "Sold" : "Available"}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-3 py-3">
                    <span className="text-sm text-gray-500">Location</span>
                    <span className="flex max-w-[60%] items-center gap-1.5 text-right text-sm font-bold text-gray-800">
                      <Icon
                        name="map-pin"
                        className="h-4 w-4 shrink-0 text-[#075e46]"
                      />
                      {listing.location || "Location unavailable"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-3 py-3">
                    <span className="text-sm text-gray-500">Listed On</span>
                    <span className="text-sm font-bold text-gray-800">
                      {formatDate(listing.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
              <div className="mt-7 border-t border-gray-100 pt-6">
                {isSold ? (
                  <button
                    type="button"
                    disabled
                    className="flex h-14 w-full cursor-not-allowed items-center justify-center gap-3 rounded-xl bg-slate-200 text-sm font-bold text-slate-500"
                  >
                    <Icon name="shopping-bag" className="h-5 w-5" />
                    Sold Out
                  </button>
                ) : (
                  <>
                    <Link
                      href={`/checkout/${listing._id}`}
                      className="flex h-14 w-full items-center justify-center gap-3 rounded-xl bg-[#075e46] text-sm font-bold text-white shadow-sm transition hover:bg-[#064936] hover:shadow-md"
                    >
                      <Icon name="shopping-bag" className="h-5 w-5" />
                      Buy Now
                    </Link>

                    <div className="mt-3">
                      <WishlistButton listingId={listing._id} />
                    </div>
                    
                    <div className="mt-3">
                      <ShareProduct title={listing.title} />
                    </div>

                    <p className="mt-3 text-center text-xs leading-5 text-gray-500">
                      Review your order and confirm your shipping details.
                    </p>
                  </>
                )}
              </div>
            </section>

            <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-7">
              <div className="flex items-center gap-2">
                <Icon name="user" className="h-5 w-5 text-[#075e46]" />

                <h2 className="text-lg font-extrabold text-gray-900">
                  Seller Information
                </h2>
              </div>

              <div className="mt-5 flex items-center gap-4">
                {listing.seller?.profileImage ? (
                  <img
                    src={listing.seller.profileImage}
                    alt={sellerName}
                    className="h-14 w-14 rounded-full border border-gray-100 object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#e8fff2] text-xl font-extrabold text-[#075e46]">
                    {sellerName.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  <h3 className="truncate text-base font-bold text-gray-900">
                    {sellerName}
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Bechedaw Marketplace Seller
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-xl bg-[#f7faf8] p-4">
                <p className="text-xs leading-6 text-gray-500">
                  Review the product information and condition carefully before
                  proceeding with a purchase.
                </p>
              </div>
            </section>

            <Link
              href="/listings"
              className="flex h-12 w-full items-center justify-center rounded-xl border border-[#075e46]/20 bg-[#e8fff2] text-sm font-bold text-[#075e46] transition hover:bg-[#075e46] hover:text-white"
            >
              Explore More Listings
            </Link>
          </aside>
        </div>

        {listing.categoryId && relatedListings.length > 0 && (
          <section
            aria-labelledby="related-listings-heading"
            className="mt-12 border-t border-[#e2eee7] pt-10 sm:mt-16 sm:pt-12"
          >
            <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#cce8da] bg-[#e8fff2] px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#075e46]">
                  More to Explore
                </span>

                <h2
                  id="related-listings-heading"
                  className="mt-3 text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl"
                >
                  Related <span className="text-[#075e46]">Listings</span>
                </h2>

                <p className="mt-2 text-sm leading-6 text-gray-500">
                  Discover more products from the same category.
                </p>
              </div>

              <Link
                href={`/listings?categoryId=${encodeURIComponent(listing.categoryId)}`}
                className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#075e46]/20 bg-white px-4 py-2.5 text-sm font-bold text-[#075e46] transition hover:bg-[#075e46] hover:text-white"
              >
                View All
                <Icon name="arrow-left" className="h-4 w-4 rotate-180" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {relatedListings.map((relatedListing) => (
                <RelatedListingCard
                  key={relatedListing._id}
                  listing={relatedListing}
                />
              ))}
            </div>
          </section>
        )}

        <RecentlyViewedProducts listing={listing} />
      </div>
    </main>
  );
}

export default function ListingDetailsPage() {
  const params = useParams<{ id: string }>();
  const listingId = params.id;

  return <ListingDetailsContent key={listingId} listingId={listingId} />;
}
