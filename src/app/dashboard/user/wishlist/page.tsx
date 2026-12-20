"use client";

import {
  useEffect,
  useState
} from "react";

import Link from "next/link";

import {
  Heart,
  RefreshCw,
  Trash2,
  LoaderCircle,
  ArrowRight,
  X
} from "lucide-react";

import { apiRequest } from "@/lib/api-client";
import { showToast } from "@/lib/toast";

import {
  notifyWishlistChange,
  useWishlistSync
} from "@/hooks/use-wishlist-sync";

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
  message?: string;
};

export default function WishlistPage() {
  const [items, setItems] = useState<
    WishlistItem[]
  >([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [actionError, setActionError] =
    useState("");

  const [removing, setRemoving] =
    useState("");

  const [selected, setSelected] =
    useState<WishlistItem | null>(null);

  const [requestKey, setRequestKey] =
    useState(0);

  useWishlistSync(setRequestKey);

  useEffect(() => {
    const controller = new AbortController();

    async function loadWishlist() {
      try {
        const result =
          await apiRequest<WishlistResponse>(
            "/buyer/wishlist",
            {
              method: "GET",
              cache: "no-store",
              signal: controller.signal
            }
          );

        if (controller.signal.aborted) {
          return;
        }

        if (
          !result.success ||
          !Array.isArray(result.items)
        ) {
          throw new Error(
            result.message ||
              "Unable to load wishlist."
          );
        }

        setItems(result.items);
        setError("");
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load wishlist."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadWishlist();

    return () => {
      controller.abort();
    };
  }, [requestKey]);

  useEffect(() => {
    if (!selected) {
      return;
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !removing) {
        setSelected(null);
        setActionError("");
      }
    }

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, [selected, removing]);

  function refresh() {
    if (loading || removing) {
      return;
    }

    setLoading(true);
    setError("");

    setRequestKey(
      (previous) => previous + 1
    );
  }

  function openRemoveModal(item: WishlistItem) {
    setSelected(item);
    setActionError("");
  }

  function closeRemoveModal() {
    if (removing) {
      return;
    }

    setSelected(null);
    setActionError("");
  }

  async function removeItem() {
    if (!selected || removing) {
      return;
    }

    const listingId = selected.listingId;

    setRemoving(listingId);
    setActionError("");

    try {
      const result = await apiRequest<{
        success: boolean;
        saved?: boolean;
        message?: string;
      }>(
        `/buyer/wishlist/${listingId}`,
        {
          method: "DELETE"
        }
      );

      if (!result.success || result.saved === true) {
        throw new Error(
          result.message ||
            "Unable to remove product."
        );
      }

      setItems((current) =>
        current.filter(
          (item) => item.listingId !== listingId
        )
      );

      setSelected(null);

      notifyWishlistChange();

      showToast.success(
        "Removed from wishlist",
        "Product removed successfully."
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to remove product.";

      setActionError(message);

      showToast.error(message);
    } finally {
      setRemoving("");
    }
  }

  return (
    <div className="min-w-0 space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <span className="text-xs font-bold uppercase tracking-widest text-[#075e46]">
          Saved Products
        </span>

        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900">
          My Wishlist
        </h1>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          Keep your favorite marketplace products
          in one place.
        </p>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <Heart
              className="h-6 w-6"
              fill="currentColor"
            />
          </span>

          <div>
            <p
              aria-live="polite"
              className="text-2xl font-extrabold text-slate-900"
            >
              {loading || error
                ? "—"
                : items.length}
            </p>

            <p className="text-xs font-medium text-slate-500">
              Saved Products
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={loading || Boolean(removing)}
          className={`${secondaryButton} inline-flex cursor-pointer items-center gap-2`}
        >
          <RefreshCw
            className={`h-4 w-4 ${
              loading ? "animate-spin" : ""
            }`}
          />

          Refresh
        </button>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState
          message={error}
          retry={refresh}
        />
      ) : items.length === 0 ? (
        <div className="space-y-5">
          <EmptyState
            title="Your Wishlist Is Empty"
            description="Explore the marketplace and save products you would like to purchase later."
          />

          <div className="flex justify-center">
            <Link
              href="/listings"
              className={`${primaryButton} inline-flex items-center justify-center gap-2`}
            >
              Explore Listings

              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid min-w-0 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((item) => {
            const listing = item.listing;

            const available =
              Boolean(listing) &&
              ["active", "approved"].includes(
                listing?.status || ""
              ) &&
              !listing?.adminRemoved;

            return (
              <article
                key={item._id}
                className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#075e46]/30 hover:shadow-lg"
              >
                <div className="relative">
                  <ProductImage
                    listing={
                      available
                        ? listing
                        : undefined
                    }
                    className="h-44 w-full rounded-none sm:h-48"
                  />

                  <button
                    type="button"
                    aria-label="Remove from wishlist"
                    onClick={() =>
                      openRemoveModal(item)
                    }
                    className="absolute top-3 right-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white text-rose-600 shadow-md transition hover:scale-105 hover:bg-rose-50"
                  >
                    <Heart
                      className="h-5 w-5"
                      fill="currentColor"
                    />
                  </button>
                </div>

                <div className="flex min-w-0 flex-1 flex-col p-5">
                  <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                      available
                        ? "bg-[#e8fff2] text-[#075e46]"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {available
                      ? "Available"
                      : "Unavailable"}
                  </span>

                  <h3 className="mt-3 line-clamp-2 font-bold break-words text-slate-900">
                    {available
                      ? listing?.title
                      : "Listing no longer available"}
                  </h3>

                  {available && (
                    <>
                      <p className="mt-2 text-lg font-extrabold text-[#075e46]">
                        {money(listing?.price)}
                      </p>

                      <p className="mt-2 text-xs leading-5 capitalize text-slate-600">
                        {listing?.condition?.replace(
                          /-/g,
                          " "
                        )}

                        {" · "}

                        {listing?.location ||
                          "Location unavailable"}
                      </p>
                    </>
                  )}

                  <p className="mt-3 text-xs text-slate-500">
                    Saved on{" "}
                    {formatDate(item.createdAt)}
                  </p>

                  <div className="mt-auto space-y-2 pt-5">
                    {available && (
                      <Link
                        href={`/listings/${item.listingId}`}
                        className={`${primaryButton} flex w-full items-center justify-center gap-2`}
                      >
                        View Details

                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        openRemoveModal(item)
                      }
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                    >
                      <Trash2 className="h-4 w-4" />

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
          onClick={closeRemoveModal}
          className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(event) =>
              event.stopPropagation()
            }
            className="relative w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl sm:p-7"
          >
            <button
              type="button"
              aria-label="Close confirmation"
              disabled={Boolean(removing)}
              onClick={closeRemoveModal}
              className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-50">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                <Trash2 className="h-6 w-6" />
              </div>
            </div>

            <h2
              id="remove-wishlist-title"
              className="mt-5 text-center text-xl font-bold tracking-tight text-slate-900"
            >
              Remove saved product?
            </h2>

            <p className="mt-3 text-center text-sm leading-6 text-slate-600">
              This product will be removed from your
              wishlist. You can save it again later
              if it is available.
            </p>

            {actionError && (
              <p
                role="alert"
                className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700"
              >
                {actionError}
              </p>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                autoFocus
                disabled={Boolean(removing)}
                onClick={closeRemoveModal}
                className={secondaryButton}
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={Boolean(removing)}
                onClick={() => void removeItem()}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {removing ? (
                  <>
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                    Removing...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}