
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent
} from "react";
import Link from "next/link";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api"
).replace(/\/$/, "");

const PAGE_SIZE = 12;

type ListingImage = string | { url?: string };

type Category = {
  _id: string;
  name: string;
  isActive?: boolean;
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
  seller?: {
    name?: string;
    profileImage?: string;
    businessName?: string;
  };
  status: string;
  isFeatured?: boolean;
  views?: number;
  createdAt?: string;
};

type FilterState = {
  categoryId: string;
  condition: string;
  minPrice: string;
  maxPrice: string;
  location: string;
};

type SortOption =
  | "newest"
  | "oldest"
  | "price-low"
  | "price-high"
  | "popular";

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

type ListingsResponse = {
  success: boolean;
  count: number;
  listings: Listing[];
  pagination: Pagination;
  message?: string;
};

type CategoriesResponse = {
  success: boolean;
  categories: Category[];
  message?: string;
};

const EMPTY_FILTERS: FilterState = {
  categoryId: "",
  condition: "",
  minPrice: "",
  maxPrice: "",
  location: ""
};

const EMPTY_PAGINATION: Pagination = {
  page: 1,
  limit: PAGE_SIZE,
  total: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPrevPage: false
};

const CONDITIONS = [
  { value: "new", label: "Brand New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" }
];

const SORT_OPTIONS: {
  value: SortOption;
  label: string;
}[] = [
  { value: "newest", label: "Newest First" },
  { value: "oldest", label: "Oldest First" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular" }
];

const formatPrice = (price: number | string) => {
  const amount = Number(price);

  if (!Number.isFinite(amount)) return "Price unavailable";

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0
  }).format(amount);
};

const getImageUrl = (image?: ListingImage) => {
  if (typeof image === "string") return image;
  return image?.url ?? "";
};

const getConditionLabel = (condition?: string) => {
  return CONDITIONS.find(
    (item) => item.value === condition
  )?.label ?? "Pre-owned";
};

function SearchIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </svg>
  );
}

function FilterIcon() {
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
      <path d="M4 7h16M7 12h10m-7 5h4" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

function EyeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function ChevronLeft() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
      <path d="m15 18-6-6 6-6" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}

function ListingCard({ listing }: { listing: Listing }) {
  const [imageFailed, setImageFailed] = useState(false);

  const imageUrl = getImageUrl(listing.images?.[0]);

  const sellerName =
    listing.seller?.businessName?.trim() ||
    listing.seller?.name?.trim() ||
    "Community Seller";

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
            <span className="text-7xl font-extrabold text-[#075e46]/30">
              {listing.title.charAt(0).toUpperCase()}
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />

        {listing.isFeatured && (
          <span className="absolute left-3 top-3 rounded-full bg-[#075e46] px-3 py-1.5 text-[11px] font-bold text-white shadow-sm">
            Featured
          </span>
        )}

        <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-bold text-[#075e46] shadow-sm">
          {getConditionLabel(listing.condition)}
        </span>

      </Link>

      <div className="flex flex-1 flex-col p-4 sm:p-5">

        <div className="flex items-center justify-between gap-2">

          <span className="truncate text-xs font-semibold text-[#075e46]">
            {listing.category?.name ?? "Other"}
          </span>

          <span className="shrink-0 text-base font-extrabold text-[#075e46] sm:text-lg">
            {formatPrice(listing.price)}
          </span>

        </div>

        <Link href={`/listings/${listing._id}`} className="mt-3">
          <h3 className="line-clamp-1 text-base font-bold text-gray-900 transition-colors group-hover:text-[#075e46] sm:text-lg">
            {listing.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-gray-600">
          {listing.description?.trim() ||
            "Discover more about this product."}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 text-xs text-gray-500">

          <span className="flex min-w-0 items-center gap-1.5 truncate">
            <MapPinIcon />
            <span className="truncate">
              {listing.location || "Location unavailable"}
            </span>
          </span>

          <span className="flex shrink-0 items-center gap-1">
            <EyeIcon />
            {listing.views ?? 0}
          </span>

        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-gray-100 pt-4">

          <div className="flex min-w-0 items-center gap-2">

            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e8fff2] text-xs font-bold text-[#075e46]">
              {sellerName.charAt(0).toUpperCase()}
            </div>

            <span className="truncate text-xs font-medium text-gray-600">
              {sellerName}
            </span>

          </div>

          <Link
            href={`/listings/${listing._id}`}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#e8fff2] px-3 py-2 text-xs font-bold text-[#075e46] transition-colors hover:bg-[#075e46] hover:text-white"
          >
            View Details
            <ChevronRight />
          </Link>

        </div>

      </div>
    </article>
  );
}

function ListingSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
      <div className="aspect-[4/3] animate-pulse bg-gray-200" />

      <div className="space-y-4 p-5">
        <div className="flex justify-between">
          <div className="h-3 w-20 animate-pulse rounded bg-gray-200" />
          <div className="h-5 w-24 animate-pulse rounded bg-gray-200" />
        </div>

        <div className="h-5 w-3/4 animate-pulse rounded bg-gray-200" />
        <div className="h-4 w-full animate-pulse rounded bg-gray-100" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-gray-100" />

        <div className="flex justify-between border-t border-gray-100 pt-4">
          <div className="h-8 w-28 animate-pulse rounded bg-gray-100" />
          <div className="h-9 w-24 animate-pulse rounded-lg bg-gray-100" />
        </div>
      </div>
    </div>
  );
}

function FilterSection({
  title,
  children
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-gray-100 py-5 last:border-0">
      <h3 className="mb-3 text-sm font-bold text-gray-900">
        {title}
      </h3>
      {children}
    </div>
  );
}

export default function BrowseListings({
  initialSearch = "",
  initialCategoryId = ""
}: {
  initialSearch?: string;
  initialCategoryId?: string;
}) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [appliedSearch, setAppliedSearch] = useState(initialSearch);

  const [draftFilters, setDraftFilters] = useState<FilterState>({
    ...EMPTY_FILTERS,
    categoryId: initialCategoryId
  });

  const [appliedFilters, setAppliedFilters] = useState<FilterState>({
    ...EMPTY_FILTERS,
    categoryId: initialCategoryId
  });

  const [sort, setSort] = useState<SortOption>("newest");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] =
    useState<Pagination>(EMPTY_PAGINATION);

  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  const [error, setError] = useState("");
  const [categoriesError, setCategoriesError] = useState("");
  const [filterError, setFilterError] = useState("");

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const updateDraftFilter = (
    key: keyof FilterState,
    value: string
  ) => {
    setDraftFilters((current) => ({
      ...current,
      [key]: value
    }));
  };

  const loadCategories = useCallback(async (signal: AbortSignal) => {
    setCategoriesLoading(true);
    setCategoriesError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/categories`,
        {
          method: "GET",
          cache: "no-store",
          signal,
          headers: {
            Accept: "application/json"
          }
        }
      );

      const result = await response.json().catch(() => null) as
        | CategoriesResponse
        | null;

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || "Unable to load categories."
        );
      }

      setCategories(
        Array.isArray(result.categories)
          ? result.categories.filter(
              (category) => category.isActive !== false
            )
          : []
      );
    } catch (err) {
      if (signal.aborted) return;

      setCategoriesError(
        err instanceof Error
          ? err.message
          : "Unable to load categories."
      );
    } finally {
      if (!signal.aborted) {
        setCategoriesLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadCategories(controller.signal);

    return () => controller.abort();
  }, [loadCategories]);

  useEffect(() => {
    const controller = new AbortController();

    const loadListings = async () => {
      setLoading(true);
      setError("");

      const params = new URLSearchParams();

      params.set("page", String(page));
      params.set("limit", String(PAGE_SIZE));
      params.set("sort", sort);

      if (appliedSearch.trim()) {
        params.set("search", appliedSearch.trim());
      }

      if (appliedFilters.categoryId) {
        params.set("categoryId", appliedFilters.categoryId);
      }

      if (appliedFilters.condition) {
        params.set("condition", appliedFilters.condition);
      }

      if (appliedFilters.minPrice.trim()) {
        params.set("minPrice", appliedFilters.minPrice.trim());
      }

      if (appliedFilters.maxPrice.trim()) {
        params.set("maxPrice", appliedFilters.maxPrice.trim());
      }

      if (appliedFilters.location.trim()) {
        params.set("location", appliedFilters.location.trim());
      }

      try {
        const response = await fetch(
          `${API_BASE_URL}/listings?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
            headers: {
              Accept: "application/json"
            }
          }
        );

        const result = await response.json().catch(() => null) as
          | ListingsResponse
          | null;

        if (!response.ok || !result?.success) {
          throw new Error(
            result?.message || "Unable to load marketplace listings."
          );
        }

        setListings(
          Array.isArray(result.listings)
            ? result.listings
            : []
        );

        setPagination(
          result.pagination ?? {
            ...EMPTY_PAGINATION,
            page,
            total: result.count ?? 0
          }
        );
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading listings."
        );

        setListings([]);
        setPagination(EMPTY_PAGINATION);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadListings();

    return () => controller.abort();
  }, [
    appliedSearch,
    appliedFilters,
    sort,
    page,
    reloadKey
  ]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setAppliedSearch(searchInput.trim());
    setPage(1);
  };

  const handleApplyFilters = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const min = draftFilters.minPrice.trim()
      ? Number(draftFilters.minPrice)
      : undefined;

    const max = draftFilters.maxPrice.trim()
      ? Number(draftFilters.maxPrice)
      : undefined;

    if (
      (min !== undefined && (!Number.isFinite(min) || min < 0)) ||
      (max !== undefined && (!Number.isFinite(max) || max < 0))
    ) {
      setFilterError("Please enter valid non-negative prices.");
      return;
    }

    if (
      min !== undefined &&
      max !== undefined &&
      min > max
    ) {
      setFilterError(
        "Minimum price cannot be greater than maximum price."
      );
      return;
    }

    setFilterError("");
    setAppliedFilters({ ...draftFilters });
    setPage(1);
    setMobileFiltersOpen(false);
  };

  const clearAllFilters = () => {
    setSearchInput("");
    setAppliedSearch("");

    setDraftFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);

    setSort("newest");
    setPage(1);
    setFilterError("");
    setMobileFiltersOpen(false);
  };

  const hasActiveFilters = Boolean(
    appliedSearch ||
    appliedFilters.categoryId ||
    appliedFilters.condition ||
    appliedFilters.minPrice ||
    appliedFilters.maxPrice ||
    appliedFilters.location ||
    sort !== "newest"
  );

  const pageNumbers = useMemo(() => {
    const totalPages = pagination.totalPages;

    if (totalPages <= 0) return [];

    const start = Math.max(
      1,
      Math.min(page - 2, totalPages - 4)
    );

    const end = Math.min(totalPages, start + 4);

    return Array.from(
      { length: end - start + 1 },
      (_, index) => start + index
    );
  }, [page, pagination.totalPages]);

  const showingFrom =
    pagination.total === 0
      ? 0
      : (page - 1) * PAGE_SIZE + 1;

  const showingTo = Math.min(
    page * PAGE_SIZE,
    pagination.total
  );

  return (
    <main className="min-h-screen bg-[#f7faf8]">

      <section className="border-b border-[#e2eee7] bg-[#f0f8f3]">

        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">

          <div className="max-w-3xl">

            <span className="inline-flex items-center gap-2 rounded-full border border-[#cce8da] bg-white px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#075e46]">
              <span className="h-2 w-2 rounded-full bg-[#075e46]" />
              Bechedaw Marketplace
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
              Discover Something{" "}
              <span className="text-[#075e46]">
                Great.
              </span>
            </h1>

            <p className="mt-4 max-w-2xl text-sm leading-7 text-gray-600 sm:text-base">
              Explore quality pre-owned products, compare prices
              and discover great deals from your community.
            </p>

          </div>

          <form
            onSubmit={handleSearch}
            className="mt-8 flex max-w-3xl flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-2 shadow-sm sm:flex-row"
          >

            <div className="flex min-w-0 flex-1 items-center gap-3 px-3">

              <SearchIcon className="h-5 w-5 shrink-0 text-[#075e46]" />

              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="What are you looking for?"
                aria-label="Search listings"
                className="h-11 w-full bg-transparent text-sm text-gray-800 outline-none placeholder:text-gray-400"
              />

            </div>

            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#075e46] px-7 text-sm font-bold text-white transition hover:bg-[#064b39]"
            >
              <SearchIcon className="h-4 w-4" />
              Search Listings
            </button>

          </form>

        </div>

      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h2 className="text-2xl font-extrabold text-gray-900">
              Browse Listings
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Find the right product at the right price.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">

            <button
              type="button"
              onClick={() => setMobileFiltersOpen((current) => !current)}
              aria-expanded={mobileFiltersOpen}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-700 transition hover:border-[#075e46] hover:text-[#075e46] lg:hidden"
            >
              <FilterIcon />
              Filters
            </button>

            <label className="flex h-10 items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 text-xs font-semibold text-gray-500">
              Sort by

              <select
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value as SortOption);
                  setPage(1);
                }}
                className="max-w-[165px] bg-transparent text-sm font-semibold text-gray-800 outline-none"
                aria-label="Sort listings"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

          </div>

        </div>

        <div className="grid items-start gap-7 lg:grid-cols-[270px_minmax(0,1fr)]">

          <aside
            className={`${
              mobileFiltersOpen ? "block" : "hidden lg:block"
            }`}
          >

            <div className="rounded-2xl border border-gray-200 bg-white p-5">

              <div className="flex items-center justify-between border-b border-gray-100 pb-4">

                <h3 className="text-base font-extrabold text-gray-900">
                  Filters
                </h3>

                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-bold text-[#075e46] transition hover:underline"
                >
                  Reset All
                </button>

              </div>

              <form onSubmit={handleApplyFilters}>

                <FilterSection title="Category">

                  <select
                    value={draftFilters.categoryId}
                    onChange={(event) =>
                      updateDraftFilter("categoryId", event.target.value)
                    }
                    className="h-11 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700 outline-none transition focus:border-[#075e46]"
                  >
                    <option value="">All Categories</option>

                    {categories.map((category) => (
                      <option
                        key={category._id}
                        value={category._id}
                      >
                        {category.name}
                      </option>
                    ))}
                  </select>

                  {categoriesLoading && (
                    <p className="mt-2 text-xs text-gray-400">
                      Loading categories...
                    </p>
                  )}

                  {categoriesError && (
                    <p className="mt-2 text-xs text-red-600">
                      {categoriesError}
                    </p>
                  )}

                </FilterSection>

                <FilterSection title="Price Range">

                  <div className="grid grid-cols-2 gap-3">

                    <div>
                      <label className="mb-2 block text-xs font-medium text-gray-500">
                        Minimum (৳)
                      </label>

                      <input
                        type="number"
                        min="0"
                        value={draftFilters.minPrice}
                        onChange={(event) =>
                          updateDraftFilter("minPrice", event.target.value)
                        }
                        placeholder="Min"
                        className="h-10 w-full min-w-0 rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-[#075e46]"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-medium text-gray-500">
                        Maximum (৳)
                      </label>

                      <input
                        type="number"
                        min="0"
                        value={draftFilters.maxPrice}
                        onChange={(event) =>
                          updateDraftFilter("maxPrice", event.target.value)
                        }
                        placeholder="Max"
                        className="h-10 w-full min-w-0 rounded-xl border border-gray-200 px-3 text-sm outline-none focus:border-[#075e46]"
                      />
                    </div>

                  </div>

                </FilterSection>

                <FilterSection title="Product Condition">

                  <div className="space-y-3">

                    {CONDITIONS.map((condition) => (
                      <label
                        key={condition.value}
                        className="flex cursor-pointer items-center gap-3 text-sm text-gray-600"
                      >
                        <input
                          type="radio"
                          name="condition"
                          value={condition.value}
                          checked={
                            draftFilters.condition === condition.value
                          }
                          onChange={(event) =>
                            updateDraftFilter("condition", event.target.value)
                          }
                          className="h-4 w-4 accent-[#075e46]"
                        />

                        {condition.label}
                      </label>
                    ))}

                    <label className="flex cursor-pointer items-center gap-3 text-sm text-gray-600">
                      <input
                        type="radio"
                        name="condition"
                        value=""
                        checked={!draftFilters.condition}
                        onChange={() =>
                          updateDraftFilter("condition", "")
                        }
                        className="h-4 w-4 accent-[#075e46]"
                      />

                      All Conditions
                    </label>

                  </div>

                </FilterSection>

                <FilterSection title="Location">

                  <div className="relative">

                    <MapPinIcon />

                    <input
                      type="text"
                      value={draftFilters.location}
                      onChange={(event) =>
                        updateDraftFilter("location", event.target.value)
                      }
                      placeholder="Enter city or area"
                      maxLength={100}
                      className="h-11 w-full rounded-xl border border-gray-200 pl-10 pr-3 text-sm outline-none transition focus:border-[#075e46]"
                    />

                  </div>

                </FilterSection>

                {filterError && (
                  <p className="mb-3 rounded-lg bg-red-50 p-3 text-xs leading-5 text-red-700">
                    {filterError}
                  </p>
                )}

                <button
                  type="submit"
                  className="h-11 w-full rounded-xl bg-[#075e46] text-sm font-bold text-white transition hover:bg-[#064b39]"
                >
                  Apply Filters
                </button>

              </form>

            </div>

          </aside>

          <div className="min-w-0">

            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">

              <p className="text-sm text-gray-600">
                {loading ? (
                  "Finding products..."
                ) : (
                  <>
                    Showing{" "}
                    <span className="font-bold text-gray-900">
                      {showingFrom}-{showingTo}
                    </span>{" "}
                    of{" "}
                    <span className="font-bold text-gray-900">
                      {pagination.total}
                    </span>{" "}
                    listings
                  </>
                )}
              </p>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-bold text-[#075e46] hover:underline"
                >
                  Clear all filters
                </button>
              )}

            </div>

            {error && (
              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center"
              >

                <h3 className="text-lg font-bold text-red-800">
                  Unable to Load Listings
                </h3>

                <p className="mt-2 text-sm leading-6 text-red-700">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={() => setReloadKey((current) => current + 1)}
                  className="mt-5 rounded-xl bg-[#075e46] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#064b39]"
                >
                  Try Again
                </button>

              </div>
            )}

            {!error && loading && (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 9 }).map((_, index) => (
                  <ListingSkeleton key={index} />
                ))}
              </div>
            )}

            {!error && !loading && listings.length === 0 && (
              <div className="rounded-2xl border border-dashed border-[#b9ddce] bg-white px-5 py-16 text-center">

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e8fff2] text-[#075e46]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    className="h-8 w-8"
                  >
                    <path d="M3 7h18l-2 13H5L3 7Z" />
                    <path d="M8 7a4 4 0 0 1 8 0" />
                  </svg>
                </div>

                <h3 className="mt-5 text-xl font-bold text-gray-900">
                  No Listings Found
                </h3>

                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-600">
                  We could not find products matching your search.
                  Try changing your filters or search terms.
                </p>

                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="mt-6 rounded-xl bg-[#075e46] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#064b39]"
                >
                  Clear Filters
                </button>

              </div>
            )}

            {!error && !loading && listings.length > 0 && (
              <>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {listings.map((listing) => (
                    <ListingCard
                      key={listing._id}
                      listing={listing}
                    />
                  ))}
                </div>

                {pagination.totalPages > 1 && (
                  <div className="mt-10 flex flex-wrap items-center justify-center gap-2">

                    <button
                      type="button"
                      disabled={!pagination.hasPrevPage}
                      onClick={() => {
                        setPage((current) => Math.max(1, current - 1));
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="flex h-10 items-center gap-1 rounded-xl border border-gray-200 bg-white px-3 text-sm font-semibold text-gray-700 transition hover:border-[#075e46] hover:text-[#075e46] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft />
                      <span className="hidden sm:inline">Previous</span>
                    </button>

                    {pageNumbers.map((pageNumber) => (
                      <button
                        key={pageNumber}
                        type="button"
                        onClick={() => {
                          setPage(pageNumber);
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }}
                        aria-current={
                          page === pageNumber ? "page" : undefined
                        }
                        className={`h-10 min-w-10 rounded-xl px-3 text-sm font-bold transition ${
                          page === pageNumber
                            ? "bg-[#075e46] text-white shadow-md"
                            : "border border-gray-200 bg-white text-gray-700 hover:border-[#075e46] hover:text-[#075e46]"
                        }`}
                      >
                        {pageNumber}
                      </button>
                    ))}

                    <button
                      type="button"
                      disabled={!pagination.hasNextPage}
                      onClick={() => {
                        setPage((current) => current + 1);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="flex h-10 items-center gap-1 rounded-xl border border-gray-200 bg-white px-3 text-sm font-semibold text-gray-700 transition hover:border-[#075e46] hover:text-[#075e46] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <span className="hidden sm:inline">Next</span>
                      <ChevronRight />
                    </button>

                  </div>
                )}

                <p className="mt-4 text-center text-xs text-gray-400">
                  Page {page} of {pagination.totalPages}
                </p>

              </>
            )}

          </div>

        </div>

      </section>

    </main>
  );
}
