"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api-client";

import {
  type Listing,
  ProductImage,
  StatusBadge,
  LoadingState,
  ErrorState,
  money,
  formatDate,
  primaryButton,
  secondaryButton,
  fieldClass,
} from "@/components/buyer/buyer-ui";

type SellerListing = Listing & {
  category?: { name: string };
  views?: number;
  isFeatured?: boolean;
  createdAt?: string;
};

type ListingsResponse = {
  success: boolean;
  listings: SellerListing[];
  pagination: {
    total: number;
    page: number;
    totalPages: number;
  };
};

export default function MyListingsPage() {
  const [data, setData] = useState<ListingsResponse | null>(null);

  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadListings() {
      try {
        const params = new URLSearchParams({
          search: query,
          status,
          page: String(page),
        });

        const result = await apiRequest<ListingsResponse>(
          `/seller/listings?${params}`,
          { signal: controller.signal },
        );

        if (controller.signal.aborted) return;

        if (!result.success) {
          throw new Error("Unable to retrieve listings");
        }

        setData(result);
        setError("");
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error ? err.message : "Unable to load listings",
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadListings();

    return () => controller.abort();
  }, [query, status, page, requestKey]);

  function refresh() {
    setLoading(true);
    setError("");
    setRequestKey((value) => value + 1);
  }

  const listings = data?.listings ?? [];
  const totalPages = data?.pagination.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-[#103f32] to-[#087457] p-6 text-white shadow-lg sm:p-9">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-100">
          Inventory Management
        </p>

        <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">
          My Listings
        </h2>

        <p className="mt-3 text-sm leading-7 text-emerald-50/80">
          Manage your marketplace products and monitor listing performance.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900">
              Your Products
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {loading || error ? "—" : (data?.pagination.total ?? 0)} listings
              found
            </p>
          </div>

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className={secondaryButton}
          >
            Refresh
          </button>
          <Link
            href="/dashboard/seller/listings/create"
            className={primaryButton}
          >
            + Add New Listing
          </Link>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            setQuery(search.trim());
            setPage(1);
            refresh();
          }}
          className="grid gap-3 md:grid-cols-[1fr_180px_auto]"
        >
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your products..."
            aria-label="Search listings"
            maxLength={100}
            className={fieldClass}
          />

          <select
            value={status}
            aria-label="Filter listing status"
            onChange={(event) => {
              setLoading(true);
              setPage(1);
              setStatus(event.target.value);
            }}
            className={`${fieldClass} capitalize`}
          >
            {["all", "active", "pending", "rejected", "sold", "removed"].map(
              (item) => (
                <option key={item} value={item}>
                  {item === "all" ? "All Statuses" : item}
                </option>
              ),
            )}
          </select>

          <button type="submit" className={primaryButton}>
            Search
          </button>
        </form>
      </section>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} retry={refresh} />
      ) : listings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h3 className="text-lg font-bold text-slate-900">
            No Listings Found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Your products will appear here.
          </p>
        </div>
      ) : (
        <>
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-sm">
                <thead className="bg-[#f7faf8] text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    {[
                      "Product",
                      "Category",
                      "Price",
                      "Status",
                      "Views",
                      "Created",
                      "Action",
                    ].map((label) => (
                      <th key={label} className="px-5 py-4">
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {listings.map((listing) => {
                    const currentStatus = listing.adminRemoved
                      ? "removed"
                      : listing.status === "approved"
                        ? "active"
                        : listing.status || "unknown";

                    return (
                      <tr
                        key={listing._id}
                        className="transition hover:bg-[#f7faf8]"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <ProductImage
                              listing={listing}
                              className="h-16 w-16 shrink-0"
                            />

                            <div className="min-w-[150px] max-w-[220px]">
                              <p className="line-clamp-2 font-bold text-slate-900">
                                {listing.title}
                              </p>

                              <p className="mt-1 text-xs capitalize text-slate-500">
                                {listing.condition}
                              </p>

                              {listing.isFeatured && (
                                <span className="mt-2 inline-block rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">
                                  Featured
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4 text-slate-600">
                          {listing.category?.name || "Uncategorized"}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 font-bold text-[#075e46]">
                          {money(listing.price)}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={currentStatus} />
                        </td>

                        <td className="px-5 py-4 font-semibold text-slate-600">
                          {listing.views ?? 0}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                          {formatDate(listing.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          {currentStatus === "active" ? (
                            <Link
                              href={`/listings/${listing._id}`}
                              className="inline-flex whitespace-nowrap rounded-lg bg-[#e8fff2] px-4 py-2 text-xs font-bold text-[#075e46] hover:bg-[#075e46] hover:text-white"
                            >
                              View Product
                            </Link>
                          ) : (
                            <span className="text-xs text-slate-400">
                              Not Published
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <button
              disabled={page <= 1}
              onClick={() => {
                setLoading(true);
                setPage((value) => value - 1);
              }}
              className={secondaryButton}
            >
              Previous
            </button>

            <span className="text-sm font-medium text-slate-600">
              Page {page} of {totalPages}
            </span>

            <button
              disabled={page >= totalPages}
              onClick={() => {
                setLoading(true);
                setPage((value) => value + 1);
              }}
              className={secondaryButton}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
