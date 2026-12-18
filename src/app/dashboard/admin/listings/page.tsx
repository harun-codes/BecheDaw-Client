
"use client";

import { useCallback, useEffect, useState } from "react";
import { RoleGuard } from "@/components/auth/role-guard";
import { apiRequest } from "@/lib/api-client";

type ListingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "sold"
  | "active";

type SortOption =
  | "newest"
  | "oldest"
  | "price-low"
  | "price-high"
  | "popular"
  | "title";

type ListingImage = string | { url?: string };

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
    email?: string;
    profileImage?: string;
    businessName?: string;
  };
  status: ListingStatus;
  isFeatured?: boolean;
  views?: number;
  createdAt?: string;
  updatedAt?: string;
};

type ListingStatistics = {
  totalListings: number;
  pending: number;
  approved: number;
  rejected: number;
  sold: number;
  active: number;
  featured: number;
};

type ListingsResponse = {
  success: boolean;
  count: number;
  pagination: {
    page: number;
    limit: number;
    totalPages: number;
  };
  statistics: ListingStatistics;
  listings: Listing[];
};

type ListingDetailsResponse = {
  success: boolean;
  listing: Listing;
  statistics?: {
    ordersCount: number;
  };
};

type ActionResponse = {
  success: boolean;
  message?: string;
  retainedForOrderHistory?: boolean;
};

type ListingActionType =
  | "approve"
  | "reject"
  | "feature"
  | "unfeature"
  | "remove";

type ListingAction = {
  type: ListingActionType;
  listing: Listing;
};

const EMPTY_STATS: ListingStatistics = {
  totalListings: 0,
  pending: 0,
  approved: 0,
  rejected: 0,
  sold: 0,
  active: 0,
  featured: 0,
};

const SORT_CONFIG: Record<
  SortOption,
  { sortBy: string; sortOrder: "asc" | "desc" }
> = {
  newest: {
    sortBy: "createdAt",
    sortOrder: "desc",
  },
  oldest: {
    sortBy: "createdAt",
    sortOrder: "asc",
  },
  "price-low": {
    sortBy: "price",
    sortOrder: "asc",
  },
  "price-high": {
    sortBy: "price",
    sortOrder: "desc",
  },
  popular: {
    sortBy: "views",
    sortOrder: "desc",
  },
  title: {
    sortBy: "title",
    sortOrder: "asc",
  },
};

const formatPrice = (price: number | string) => {
  const amount = Number(price);

  if (!Number.isFinite(amount)) return "N/A";

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (date?: string) => {
  if (!date) return "N/A";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "N/A";

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getImageUrl = (image?: ListingImage) => {
  if (typeof image === "string") return image;
  return image?.url ?? "";
};

const statusStyle = (status: string) => {
  switch (status) {
    case "approved":
      return "bg-green-100 text-green-700";
    case "active":
      return "bg-emerald-100 text-emerald-700";
    case "pending":
      return "bg-amber-100 text-amber-700";
    case "rejected":
      return "bg-red-100 text-red-700";
    case "sold":
      return "bg-blue-100 text-blue-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
};

const conditionLabel = (condition?: string) => {
  if (!condition) return "N/A";

  return condition
    .split("-")
    .map(
      (word) =>
        word.charAt(0).toUpperCase() + word.slice(1)
    )
    .join(" ");
};

const actionContent = (type: ListingActionType) => {
  const content: Record<
    ListingActionType,
    {
      title: string;
      description: string;
      button: string;
    }
  > = {
    approve: {
      title: "Approve Listing",
      description:
        "This listing will be approved and made eligible for display on the marketplace.",
      button: "Approve Listing",
    },
    reject: {
      title: "Reject Listing",
      description:
        "This listing will be rejected and will not be available for public browsing.",
      button: "Reject Listing",
    },
    feature: {
      title: "Feature Listing",
      description:
        "This listing will receive featured status and can appear in the featured marketplace section.",
      button: "Feature Listing",
    },
    unfeature: {
      title: "Remove Featured Status",
      description:
        "This listing will no longer have featured status.",
      button: "Unfeature Listing",
    },
    remove: {
      title: "Remove Listing",
      description:
        "This listing will be removed from the marketplace. Existing order history will be preserved according to the backend deletion rules.",
      button: "Remove Listing",
    },
  };

  return content[type];
};

export default function AdminListingsPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [statistics, setStatistics] =
    useState<ListingStatistics>(EMPTY_STATS);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState("all");
  const [conditionFilter, setConditionFilter] = useState("all");
  const [featuredFilter, setFeaturedFilter] = useState("all");

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [sortValue, setSortValue] =
    useState<SortOption>("newest");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [pendingAction, setPendingAction] =
    useState<ListingAction | null>(null);

  const [actionLoading, setActionLoading] = useState(false);

  const [selectedListing, setSelectedListing] =
    useState<Listing | null>(null);

  const [detailOrdersCount, setDetailOrdersCount] = useState(0);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 350);

    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const loadListings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();
      const sort = SORT_CONFIG[sortValue];

      params.set("status", statusFilter);
      params.set("page", String(page));
      params.set("limit", "10");
      params.set("sortBy", sort.sortBy);
      params.set("sortOrder", sort.sortOrder);

      if (search) {
        params.set("search", search);
      }

      if (conditionFilter !== "all") {
        params.set("condition", conditionFilter);
      }

      if (featuredFilter !== "all") {
        params.set("featured", featuredFilter);
      }

      if (minPrice.trim()) {
        params.set("minPrice", minPrice);
      }

      if (maxPrice.trim()) {
        params.set("maxPrice", maxPrice);
      }

      const result = await apiRequest<ListingsResponse>(
        `/admin/listings?${params.toString()}`
      );

      setListings(result.listings ?? []);
      setStatistics(result.statistics ?? EMPTY_STATS);
      setTotalCount(result.count ?? 0);

      setTotalPages(
        Math.max(1, result.pagination?.totalPages ?? 1)
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load listings."
      );
    } finally {
      setLoading(false);
    }
  }, [
    statusFilter,
    conditionFilter,
    featuredFilter,
    minPrice,
    maxPrice,
    search,
    sortValue,
    page,
  ]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadListings();
  }, [loadListings]);

  const handleFilterChange = (callback: () => void) => {
    callback();
    setPage(1);
  };

  const handleRefresh = () => {
    setNotice("");
    void loadListings();
  };

  const handleListingDetails = async (listingId: string) => {
    setDetailsLoading(true);
    setDetailsError("");
    setSelectedListing(null);
    setDetailOrdersCount(0);

    try {
      const result =
        await apiRequest<ListingDetailsResponse>(
          `/admin/listings/${listingId}`
        );

      setSelectedListing(result.listing);

      setDetailOrdersCount(
        result.statistics?.ordersCount ?? 0
      );
    } catch (err) {
      setDetailsError(
        err instanceof Error
          ? err.message
          : "Unable to retrieve listing details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleConfirmAction = async () => {
    if (!pendingAction || actionLoading) return;

    const { type, listing } = pendingAction;

    setActionLoading(true);
    setError("");
    setNotice("");

    try {
      let result: ActionResponse;

      if (type === "approve" || type === "reject") {
        result = await apiRequest<ActionResponse>(
          `/admin/listings/${listing._id}/status`,
          {
            method: "PATCH",
            body: JSON.stringify({
              status:
                type === "approve" ? "approved" : "rejected",
            }),
          }
        );
      } else if (
        type === "feature" ||
        type === "unfeature"
      ) {
        result = await apiRequest<ActionResponse>(
          `/admin/listings/${listing._id}/featured`,
          {
            method: "PATCH",
            body: JSON.stringify({
              isFeatured: type === "feature",
            }),
          }
        );
      } else {
        result = await apiRequest<ActionResponse>(
          `/admin/listings/${listing._id}`,
          {
            method: "DELETE",
          }
        );
      }

      const successMessage =
        result.message ||
        (type === "remove"
          ? result.retainedForOrderHistory
            ? "Listing removed successfully. Order history has been preserved."
            : "Listing removed successfully."
          : "Listing updated successfully.");

      setNotice(successMessage);
      setPendingAction(null);

      if (type === "remove") {
        setSelectedListing(null);
      }

      await loadListings();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to complete this action."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const resetFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatusFilter("all");
    setConditionFilter("all");
    setFeaturedFilter("all");
    setMinPrice("");
    setMaxPrice("");
    setSortValue("newest");
    setPage(1);
  };

  const statusTabs = [
    {
      label: "All Listings",
      value: "all",
      count: statistics.totalListings,
    },
    {
      label: "Pending",
      value: "pending",
      count: statistics.pending,
    },
    {
      label: "Approved",
      value: "approved",
      count: statistics.approved,
    },
    {
      label: "Active",
      value: "active",
      count: statistics.active,
    },
    {
      label: "Rejected",
      value: "rejected",
      count: statistics.rejected,
    },
    {
      label: "Sold",
      value: "sold",
      count: statistics.sold,
    },
  ];

  return (
    <RoleGuard requiredRole="admin">
      <main className="min-h-screen bg-[#f5f7f5] p-4 sm:p-5 md:p-8">
        <div className="mx-auto max-w-7xl">

          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-[#43836a]">
                Administration
              </p>

              <h1 className="mt-2 text-3xl font-bold text-[#103f32]">
                Manage Listings
              </h1>

              <p className="mt-2 text-sm text-gray-600">
                Review, organize and moderate all marketplace listings.
              </p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "Refresh Data"}
            </button>
          </div>

          {error && (
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <span>{error}</span>

              <button
                type="button"
                onClick={() => void loadListings()}
                className="font-semibold underline"
              >
                Retry
              </button>
            </div>
          )}

          {notice && (
            <div className="mb-5 flex items-center justify-between gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
              <span>{notice}</span>

              <button
                type="button"
                onClick={() => setNotice("")}
                className="font-bold"
                aria-label="Dismiss notification"
              >
                ×
              </button>
            </div>
          )}

          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            <StatCard
              title="Total Listings"
              value={statistics.totalListings}
              color="green"
            />

            <StatCard
              title="Pending"
              value={statistics.pending}
              color="yellow"
            />

            <StatCard
              title="Approved"
              value={statistics.approved}
              color="emerald"
            />

            <StatCard
              title="Active"
              value={statistics.active}
              color="blue"
            />

            <StatCard
              title="Rejected"
              value={statistics.rejected}
              color="red"
            />

            <StatCard
              title="Featured"
              value={statistics.featured}
              color="purple"
            />
          </div>

          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

            <div className="border-b border-gray-200 p-5">
              <div className="mb-5">
                <h2 className="text-xl font-bold text-[#103f32]">
                  Listing Directory
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Manage product listings submitted by marketplace sellers.
                </p>
              </div>

              <div className="mb-5 flex flex-wrap gap-2">
                {statusTabs.map((tab) => (
                  <button
                    type="button"
                    key={tab.value}
                    onClick={() =>
                      handleFilterChange(() =>
                        setStatusFilter(tab.value)
                      )
                    }
                    className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                      statusFilter === tab.value
                        ? "bg-[#103f32] text-white shadow-sm"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {tab.label}

                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        statusFilter === tab.value
                          ? "bg-white/20 text-white"
                          : "bg-white text-gray-600"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">

                <div className="relative xl:col-span-2">
                  <svg
                    className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.35-4.35" />
                  </svg>

                  <input
                    type="search"
                    value={searchInput}
                    onChange={(event) =>
                      setSearchInput(event.target.value)
                    }
                    placeholder="Search by product title, description or location..."
                    className="w-full rounded-lg border border-gray-300 py-3 pl-11 pr-4 text-sm text-gray-700 outline-none transition focus:border-[#43836a] focus:ring-2 focus:ring-green-50"
                  />
                </div>

                <select
                  value={conditionFilter}
                  onChange={(event) =>
                    handleFilterChange(() =>
                      setConditionFilter(event.target.value)
                    )
                  }
                  className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-[#43836a]"
                >
                  <option value="all">All Conditions</option>
                  <option value="new">New</option>
                  <option value="like-new">Like New</option>
                  <option value="used">Used</option>
                  <option value="refurbished">Refurbished</option>
                </select>

                <select
                  value={featuredFilter}
                  onChange={(event) =>
                    handleFilterChange(() =>
                      setFeaturedFilter(event.target.value)
                    )
                  }
                  className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-[#43836a]"
                >
                  <option value="all">All Featured Status</option>
                  <option value="true">Featured Only</option>
                  <option value="false">Not Featured</option>
                </select>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-500">
                    Minimum Price (BDT)
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={minPrice}
                    onChange={(event) =>
                      handleFilterChange(() =>
                        setMinPrice(event.target.value)
                      )
                    }
                    placeholder="Minimum price"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#43836a]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-500">
                    Maximum Price (BDT)
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={maxPrice}
                    onChange={(event) =>
                      handleFilterChange(() =>
                        setMaxPrice(event.target.value)
                      )
                    }
                    placeholder="Maximum price"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-[#43836a]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-gray-500">
                    Sort Listings
                  </label>

                  <select
                    value={sortValue}
                    onChange={(event) =>
                      handleFilterChange(() =>
                        setSortValue(
                          event.target.value as SortOption
                        )
                      )
                    }
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-[#43836a]"
                  >
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                    <option value="price-low">Price: Low to High</option>
                    <option value="price-high">Price: High to Low</option>
                    <option value="popular">Most Viewed</option>
                    <option value="title">Title: A to Z</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
                  >
                    Reset All Filters
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-2 px-5 py-4 sm:flex-row sm:items-center">
              <div>
                <h3 className="font-bold text-[#103f32]">
                  All Marketplace Listings
                </h3>

                <p className="mt-1 text-xs text-gray-500">
                  {loading
                    ? "Loading listing records..."
                    : `Showing ${listings.length} of ${totalCount} listings`}
                </p>
              </div>

              <span className="text-xs text-gray-500">
                Page {page} of {totalPages}
              </span>
            </div>

            {loading ? (
              <TableLoading />
            ) : listings.length === 0 ? (
              <div className="px-5 py-20 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                  <svg
                    className="h-8 w-8 text-gray-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  >
                    <path d="M3 7h18v13H3z" />
                    <path d="M3 7l2-4h14l2 4" />
                    <path d="M9 12h6" />
                  </svg>
                </div>

                <h3 className="mt-4 text-lg font-bold text-gray-800">
                  No Listings Found
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  There are no listings matching your current filters.
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 rounded-lg bg-[#075e46] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#064d3a]"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                    <tr>
                      <th className="px-5 py-4">Product</th>
                      <th className="px-5 py-4">Seller</th>
                      <th className="px-5 py-4">Category</th>
                      <th className="px-5 py-4">Price</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Views</th>
                      <th className="px-5 py-4">Created</th>
                      <th className="px-5 py-4">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {listings.map((listing) => {
                      const imageUrl = getImageUrl(
                        listing.images?.[0]
                      );

                      return (
                        <tr
                          key={listing._id}
                          className="transition hover:bg-gray-50"
                        >
                          <td className="px-5 py-4">
                            <div className="flex min-w-[230px] items-center gap-3">
                              {imageUrl ? (
                                <img
                                  src={imageUrl}
                                  alt={listing.title}
                                  className="h-14 w-14 shrink-0 rounded-lg border border-gray-200 object-cover"
                                />
                              ) : (
                                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-400">
                                  No Image
                                </div>
                              )}

                              <div className="min-w-0">
                                <p className="max-w-[180px] truncate font-semibold text-gray-900">
                                  {listing.title}
                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                  {conditionLabel(listing.condition)}
                                </p>

                                {listing.isFeatured && (
                                  <span className="mt-1 inline-flex rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-semibold text-purple-700">
                                    Featured
                                  </span>
                                )}
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-4">
                            <p className="font-medium text-gray-800">
                              {listing.seller?.name ||
                                "Unknown Seller"}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {listing.seller?.email || "N/A"}
                            </p>
                          </td>

                          <td className="px-5 py-4 text-gray-600">
                            {listing.category?.name ||
                              "Uncategorized"}
                          </td>

                          <td className="px-5 py-4 font-semibold text-[#075e46]">
                            {formatPrice(listing.price)}
                          </td>

                          <td className="px-5 py-4">
                            <span
                              className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${statusStyle(
                                listing.status
                              )}`}
                            >
                              {listing.status}
                            </span>
                          </td>

                          <td className="px-5 py-4 text-gray-600">
                            {listing.views ?? 0}
                          </td>

                          <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                            {formatDate(listing.createdAt)}
                          </td>

                          <td className="px-5 py-4">
                            <div className="flex min-w-[190px] flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  void handleListingDetails(
                                    listing._id
                                  )
                                }
                                className="rounded-md bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
                              >
                                Details
                              </button>

                              {listing.status === "pending" && (
                                <>
                                  <button
                                    type="button"
                                    disabled={
                                      !!pendingAction || actionLoading
                                    }
                                    onClick={() =>
                                      setPendingAction({
                                        type: "approve",
                                        listing,
                                      })
                                    }
                                    className="rounded-md bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-100 disabled:opacity-50"
                                  >
                                    Approve
                                  </button>

                                  <button
                                    type="button"
                                    disabled={
                                      !!pendingAction || actionLoading
                                    }
                                    onClick={() =>
                                      setPendingAction({
                                        type: "reject",
                                        listing,
                                      })
                                    }
                                    className="rounded-md bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                                  >
                                    Reject
                                  </button>
                                </>
                              )}

                              {(listing.status === "approved" ||
                                listing.status === "active") && (
                                <button
                                  type="button"
                                  disabled={
                                    !!pendingAction || actionLoading
                                  }
                                  onClick={() =>
                                    setPendingAction({
                                      type: listing.isFeatured
                                        ? "unfeature"
                                        : "feature",
                                      listing,
                                    })
                                  }
                                  className="rounded-md bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-700 transition hover:bg-purple-100 disabled:opacity-50"
                                >
                                  {listing.isFeatured
                                    ? "Unfeature"
                                    : "Feature"}
                                </button>
                              )}

                              <button
                                type="button"
                                disabled={
                                  !!pendingAction || actionLoading
                                }
                                onClick={() =>
                                  setPendingAction({
                                    type: "remove",
                                    listing,
                                  })
                                }
                                className="rounded-md bg-gray-100 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-200 disabled:opacity-50"
                              >
                                Remove
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {!loading && listings.length > 0 && (
              <div className="flex flex-col justify-between gap-4 border-t border-gray-200 px-5 py-5 sm:flex-row sm:items-center">
                <p className="text-sm text-gray-500">
                  Showing {(page - 1) * 10 + 1}–
                  {Math.min(page * 10, totalCount)} of{" "}
                  {totalCount} results
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() =>
                      setPage((current) => current - 1)
                    }
                    className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <span className="rounded-lg bg-[#103f32] px-4 py-2 text-sm font-semibold text-white">
                    {page}
                  </span>

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() =>
                      setPage((current) => current + 1)
                    }
                    className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {pendingAction && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f0f5f1] text-[#075e46]">
                <svg
                  className="h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  {pendingAction.type === "remove" ||
                  pendingAction.type === "reject" ? (
                    <>
                      <path d="M12 3 2.8 20h18.4L12 3Z" />
                      <path d="M12 9v5" />
                      <path d="M12 17h.01" />
                    </>
                  ) : (
                    <>
                      <path d="m5 12 4 4L19 6" />
                      <circle cx="12" cy="12" r="10" />
                    </>
                  )}
                </svg>
              </div>

              <h2 className="mt-5 text-xl font-bold text-[#103f32]">
                {actionContent(pendingAction.type).title}
              </h2>

              <p className="mt-3 text-sm leading-6 text-gray-600">
                {actionContent(pendingAction.type).description}
              </p>

              <div className="mt-4 rounded-lg bg-gray-50 p-3">
                <p className="text-xs font-semibold uppercase text-gray-500">
                  Selected Product
                </p>

                <p className="mt-1 font-semibold text-gray-800">
                  {pendingAction.listing.title}
                </p>
              </div>

              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => setPendingAction(null)}
                  className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => void handleConfirmAction()}
                  className={`rounded-lg px-5 py-3 text-sm font-semibold text-white transition disabled:opacity-50 ${
                    pendingAction.type === "remove" ||
                    pendingAction.type === "reject"
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-[#075e46] hover:bg-[#064d3a]"
                  }`}
                >
                  {actionLoading
                    ? "Processing..."
                    : actionContent(pendingAction.type).button}
                </button>
              </div>
            </div>
          </div>
        )}

        {(detailsLoading || detailsError || selectedListing) && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
            <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl">

              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-5">
                <div>
                  <h2 className="text-xl font-bold text-[#103f32]">
                    Listing Details
                  </h2>

                  <p className="mt-1 text-xs text-gray-500">
                    Complete product information
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedListing(null);
                    setDetailsError("");
                  }}
                  className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200"
                >
                  Close
                </button>
              </div>

              {detailsLoading ? (
                <div className="p-12 text-center text-gray-500">
                  Loading listing details...
                </div>
              ) : detailsError ? (
                <div className="p-10 text-center">
                  <p className="text-sm text-red-600">
                    {detailsError}
                  </p>

                  <button
                    type="button"
                    onClick={() => setDetailsError("")}
                    className="mt-4 rounded-lg bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700"
                  >
                    Close Message
                  </button>
                </div>
              ) : selectedListing ? (
                <div className="space-y-6 p-6">

                  <div>
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(
                          selectedListing.status
                        )}`}
                      >
                        {selectedListing.status}
                      </span>

                      {selectedListing.isFeatured && (
                        <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
                          Featured Listing
                        </span>
                      )}
                    </div>

                    <h3 className="text-2xl font-bold text-[#103f32]">
                      {selectedListing.title}
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                      Listed on{" "}
                      {formatDate(selectedListing.createdAt)}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {selectedListing.images?.map(
                      (image, index) => {
                        const src = getImageUrl(image);

                        return src ? (
                          <img
                            key={`${src}-${index}`}
                            src={src}
                            alt={`${selectedListing.title} ${index + 1}`}
                            className="h-44 w-full rounded-xl border border-gray-200 object-cover"
                          />
                        ) : null;
                      }
                    )}

                    {(!selectedListing.images ||
                      selectedListing.images.length === 0) && (
                      <div className="flex h-44 items-center justify-center rounded-xl bg-gray-100 text-sm text-gray-400 sm:col-span-3">
                        No product images available.
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <DetailItem
                      label="Price"
                      value={formatPrice(selectedListing.price)}
                    />

                    <DetailItem
                      label="Category"
                      value={selectedListing.category?.name}
                    />

                    <DetailItem
                      label="Condition"
                      value={conditionLabel(selectedListing.condition)}
                    />

                    <DetailItem
                      label="Location"
                      value={selectedListing.location}
                    />

                    <DetailItem
                      label="Total Views"
                      value={String(selectedListing.views ?? 0)}
                    />

                    <DetailItem
                      label="Existing Orders"
                      value={String(detailOrdersCount)}
                    />
                  </div>

                  <div>
                    <h4 className="mb-2 font-bold text-[#103f32]">
                      Product Description
                    </h4>

                    <p className="whitespace-pre-wrap rounded-xl bg-gray-50 p-4 text-sm leading-7 text-gray-700">
                      {selectedListing.description ||
                        "No description available."}
                    </p>
                  </div>

                  <div>
                    <h4 className="mb-3 font-bold text-[#103f32]">
                      Seller Information
                    </h4>

                    <div className="flex flex-col gap-3 rounded-xl border border-gray-200 p-4 sm:flex-row sm:items-center">
                      {selectedListing.seller?.profileImage ? (
                        <img
                          src={selectedListing.seller.profileImage}
                          alt={
                            selectedListing.seller.name || "Seller"
                          }
                          className="h-12 w-12 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 font-bold text-[#075e46]">
                          {(
                            selectedListing.seller?.name || "S"
                          )
                            .charAt(0)
                            .toUpperCase()}
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="font-semibold text-gray-900">
                          {selectedListing.seller?.name ||
                            "Unknown Seller"}
                        </p>

                        <p className="break-all text-sm text-gray-500">
                          {selectedListing.seller?.email || "N/A"}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {selectedListing.seller?.businessName ||
                            "Individual Seller"}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-end gap-3 border-t border-gray-200 pt-5">
                    {selectedListing.status === "pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setPendingAction({
                              type: "reject",
                              listing: selectedListing,
                            });
                            setSelectedListing(null);
                          }}
                          className="rounded-lg bg-red-50 px-5 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-100"
                        >
                          Reject
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setPendingAction({
                              type: "approve",
                              listing: selectedListing,
                            });
                            setSelectedListing(null);
                          }}
                          className="rounded-lg bg-[#075e46] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#064d3a]"
                        >
                          Approve
                        </button>
                      </>
                    )}

                    {(selectedListing.status === "approved" ||
                      selectedListing.status === "active") && (
                      <button
                        type="button"
                        onClick={() => {
                          setPendingAction({
                            type: selectedListing.isFeatured
                              ? "unfeature"
                              : "feature",
                            listing: selectedListing,
                          });
                          setSelectedListing(null);
                        }}
                        className="rounded-lg bg-purple-50 px-5 py-2.5 text-sm font-semibold text-purple-700 hover:bg-purple-100"
                      >
                        {selectedListing.isFeatured
                          ? "Unfeature"
                          : "Feature"}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setPendingAction({
                          type: "remove",
                          listing: selectedListing,
                        });
                        setSelectedListing(null);
                      }}
                      className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      Remove Listing
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        )}
      </main>
    </RoleGuard>
  );
}

function StatCard({
  title,
  value,
  color,
}: {
  title: string;
  value: number;
  color: string;
}) {
  const colorClasses: Record<string, string> = {
    green: "bg-green-50 text-green-700",
    yellow: "bg-yellow-50 text-yellow-700",
    emerald: "bg-emerald-50 text-emerald-700",
    blue: "bg-blue-50 text-blue-700",
    red: "bg-red-50 text-red-700",
    purple: "bg-purple-50 text-purple-700",
  };

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-gray-500">
          {title}
        </p>

        <span
          className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold ${colorClasses[color]}`}
        >
          #
        </span>
      </div>

      <p className="mt-4 text-3xl font-bold text-[#103f32]">
        {value.toLocaleString("en-BD")}
      </p>
    </div>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value?: string;
}) {
  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </p>

      <p className="mt-2 break-words font-semibold text-gray-800">
        {value || "N/A"}
      </p>
    </div>
  );
}

function TableLoading() {
  return (
    <div className="animate-pulse space-y-4 p-5">
      {Array.from({ length: 7 }).map((_, index) => (
        <div
          key={index}
          className="flex items-center gap-4 border-b border-gray-100 pb-4"
        >
          <div className="h-14 w-14 rounded-lg bg-gray-200" />

          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 rounded bg-gray-200" />
            <div className="h-3 w-1/4 rounded bg-gray-100" />
          </div>

          <div className="hidden h-5 w-20 rounded bg-gray-100 sm:block" />
          <div className="hidden h-5 w-20 rounded bg-gray-100 md:block" />
          <div className="h-8 w-24 rounded bg-gray-100" />
        </div>
      ))}
    </div>
  );
}
