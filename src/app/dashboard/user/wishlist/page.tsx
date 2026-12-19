
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api-client";

import {
  type WishlistItem,
  ProductImage,
  EmptyState,
  ErrorState,
  LoadingState,
  primaryButton,
  secondaryButton,
  money,
  formatDate
} from "@/components/buyer/buyer-ui";

type WishlistResponse = {
  success: boolean;
  count: number;
  items: WishlistItem[];
};

export default function WishlistPage() {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [actionError, setActionError] = useState("");
  const [removing, setRemoving] = useState("");
  const [selected, setSelected] = useState<WishlistItem | null>(null);
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadWishlist() {
      try {
        const result = await apiRequest<WishlistResponse>(
          "/buyer/wishlist",
          { signal: controller.signal }
        );

        if (controller.signal.aborted) return;

        if (!result.success) {
          throw new Error("Unable to load wishlist");
        }

        setItems(result.items);
        setError("");
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load wishlist"
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadWishlist();

    return () => controller.abort();
  }, [requestKey]);

  function refresh() {
    setLoading(true);
    setError("");
    setRequestKey((value) => value + 1);
  }

  async function removeItem() {
    if (!selected || removing) return;

    const listingId = selected.listingId;

    setRemoving(listingId);
    setActionError("");
    setFeedback("");

    try {
      const result = await apiRequest<{ success: boolean }>(
        `/buyer/wishlist/${listingId}`,
        { method: "DELETE" }
      );

      if (!result.success) {
        throw new Error("Unable to remove product");
      }

      setItems((current) =>
        current.filter((item) => item.listingId !== listingId)
      );

      setSelected(null);
      setFeedback("Product removed from your wishlist.");
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Unable to remove product"
      );
    } finally {
      setRemoving("");
    }
  }

  return (
    <div className="space-y-6">

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="text-xs font-bold uppercase tracking-widest text-[#075e46]">
          Saved Products
        </span>

        <h2 className="mt-3 text-3xl font-extrabold text-slate-900">
          My Wishlist
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          Keep your favorite marketplace products in one place.
        </p>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">

        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-2xl text-rose-600">
            ♡
          </span>

          <div>
            <p className="text-xl font-extrabold text-slate-900">
              {loading || error ? "—" : items.length}
            </p>

            <p className="text-xs text-slate-500">
              Saved Products
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={loading || Boolean(removing)}
          className={secondaryButton}
        >
          Refresh
        </button>
      </div>

      {feedback && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          {feedback}
        </div>
      )}

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} retry={refresh} />
      ) : items.length === 0 ? (
        <EmptyState
          title="Your Wishlist Is Empty"
          description="Explore the marketplace and save products you would like to purchase later."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const listing = item.listing;

            const available =
              Boolean(listing) &&
              ["active", "approved"].includes(listing?.status || "") &&
              !listing?.adminRemoved;

            return (
              <article
                key={item._id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-[#075e46]/30 hover:shadow-lg"
              >

                <div className="relative">
                  <ProductImage
                    listing={available ? listing : undefined}
                    className="h-44 w-full rounded-none sm:h-48"
                  />

                  <button
                    type="button"
                    aria-label="Remove from wishlist"
                    onClick={() => {
                      setSelected(item);
                      setActionError("");
                    }}
                    className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl text-rose-600 shadow-md transition hover:bg-rose-50"
                  >
                    ♥
                  </button>
                </div>

                <div className="flex flex-1 flex-col p-4">

                  <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                    available
                      ? "bg-[#e8fff2] text-[#075e46]"
                      : "bg-slate-100 text-slate-600"
                  }`}>
                    {available ? "Available" : "Unavailable"}
                  </span>

                  <h3 className="mt-3 line-clamp-2 font-bold text-slate-900">
                    {available
                      ? listing?.title
                      : "Listing no longer available"}
                  </h3>

                  {available && (
                    <>
                      <p className="mt-2 text-lg font-extrabold text-[#075e46]">
                        {money(listing?.price)}
                      </p>

                      <p className="mt-2 text-xs capitalize text-slate-600">
                        {listing?.condition?.replace(/-/g, " ")}
                        {" · "}
                        {listing?.location || "Location unavailable"}
                      </p>
                    </>
                  )}

                  <p className="mt-3 text-xs text-slate-500">
                    Saved on {formatDate(item.createdAt)}
                  </p>

                  <div className="mt-auto space-y-2 pt-5">
                    {available && (
                      <Link
                        href={`/listings/${item.listingId}`}
                        className={`${primaryButton} w-full`}
                      >
                        View Details
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setSelected(item);
                        setActionError("");
                      }}
                      className="w-full rounded-xl border border-red-100 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="remove-wishlist-title"
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-3xl text-rose-600">
              ♡
            </div>

            <h3
              id="remove-wishlist-title"
              className="mt-5 text-center text-xl font-extrabold text-slate-900"
            >
              Remove Saved Product?
            </h3>

            <p className="mt-3 text-center text-sm leading-6 text-slate-600">
              This product will be removed from your wishlist.
              You can save it again later if it is available.
            </p>

            {actionError && (
              <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {actionError}
              </p>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={Boolean(removing)}
                onClick={() => setSelected(null)}
                className={secondaryButton}
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={Boolean(removing)}
                onClick={() => void removeItem()}
                className="rounded-xl bg-red-600 px-4 py-3 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {removing ? "Removing..." : "Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
