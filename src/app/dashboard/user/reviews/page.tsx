
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api-client";

import {
  LoadingState,
  ErrorState,
  formatDate,
  primaryButton,
  secondaryButton
} from "@/components/buyer/buyer-ui";

type Review = {
  _id: string;
  orderId?: string;
  listingId?: string;
  listingTitle: string;
  rating: number;
  comment?: string;
  status?: string;
  adminRemoved?: boolean;
  isRemoved?: boolean;
  isDeleted?: boolean;
  createdAt?: string;
};

type ReviewResponse = {
  success: boolean;
  statistics: {
    totalReviews: number;
    averageRating: number;
    fiveStarReviews: number;
  };
  reviews: Review[];
  message?: string;
};

function Stars({ rating }: { rating: number }) {
  return (
    <div
      aria-label={`${rating} out of 5 stars`}
      className="flex items-center gap-1 text-xl"
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <span
          key={star}
          className={
            star <= rating
              ? "text-amber-500"
              : "text-slate-300"
          }
        >
          ★
        </span>
      ))}

      <span className="ml-2 text-sm font-bold text-slate-700">
        {rating}/5
      </span>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon
}: {
  title: string;
  value: string | number;
  icon: string;
}) {
  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">

        <p className="text-sm font-semibold text-slate-600">
          {title}
        </p>

        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8fff2] text-xl font-bold text-[#075e46]">
          {icon}
        </span>

      </div>

      <p className="mt-4 text-3xl font-extrabold text-slate-900">
        {value}
      </p>
    </article>
  );
}

export default function MyReviewsPage() {
  const [data, setData] = useState<ReviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadReviews() {
      try {
        const result = await apiRequest<ReviewResponse>(
          "/buyer/reviews",
          {
            method: "GET",
            signal: controller.signal
          }
        );

        if (controller.signal.aborted) return;

        if (!result.success || !Array.isArray(result.reviews)) {
          throw new Error(
            result.message || "Unable to retrieve reviews"
          );
        }

        setData(result);
        setError("");
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load reviews"
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadReviews();

    return () => controller.abort();
  }, [requestKey]);

  function refresh() {
    setLoading(true);
    setError("");
    setRequestKey((value) => value + 1);
  }

  const reviews = data?.reviews ?? [];

  const filteredReviews =
    filter === "all"
      ? reviews
      : reviews.filter(
          (review) => review.rating === Number(filter)
        );

  return (
    <div className="space-y-6">

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

        <span className="text-xs font-bold uppercase tracking-widest text-[#075e46]">
          Your Community Feedback
        </span>

        <h2 className="mt-3 text-3xl font-extrabold text-slate-900">
          My Reviews
        </h2>

        <p className="mt-2 text-sm leading-7 text-slate-600">
          View the ratings and feedback you have shared
          after receiving your marketplace purchases.
        </p>

      </section>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} retry={refresh} />
      ) : (
        <>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

            <StatCard
              title="Total Reviews"
              value={data?.statistics.totalReviews ?? 0}
              icon="★"
            />

            <StatCard
              title="Average Rating"
              value={`${(data?.statistics.averageRating ?? 0).toFixed(1)}/5`}
              icon="☆"
            />

            <StatCard
              title="Five Star Reviews"
              value={data?.statistics.fiveStarReviews ?? 0}
              icon="✓"
            />

          </div>

          <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5">

            <div>
              <h3 className="font-extrabold text-slate-900">
                Review History
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Showing {filteredReviews.length} reviews
              </p>
            </div>

            <div className="flex w-full gap-3 sm:w-auto">

              <select
                aria-label="Filter by rating"
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none focus:border-[#075e46]"
              >
                <option value="all">All Ratings</option>

                {[5, 4, 3, 2, 1].map((rating) => (
                  <option key={rating} value={rating}>
                    {rating} {rating === 1 ? "Star" : "Stars"}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={refresh}
                className={secondaryButton}
              >
                Refresh
              </button>

            </div>

          </section>

          {filteredReviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">

              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e8fff2] text-3xl text-[#075e46]">
                ☆
              </span>

              <h3 className="mt-5 text-lg font-extrabold text-slate-900">
                {reviews.length === 0
                  ? "No Reviews Yet"
                  : "No Matching Reviews"}
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-slate-600">
                You can leave a review from your order
                details page after receiving your product.
              </p>

              <Link
                href="/dashboard/user/orders"
                className={`${primaryButton} mt-6`}
              >
                View My Orders
              </Link>

            </div>
          ) : (
            <div className="grid gap-5 xl:grid-cols-2">

              {filteredReviews.map((review) => {
                const removed =
                  review.adminRemoved ||
                  review.isRemoved ||
                  review.isDeleted ||
                  ["removed", "deleted", "rejected"].includes(
                    review.status || ""
                  );

                return (
                  <article
                    key={review._id}
                    className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#075e46]/30 hover:shadow-md sm:p-6"
                  >

                    <div className="flex flex-wrap items-start justify-between gap-3">

                      <span className="rounded-full bg-[#e8fff2] px-3 py-1.5 text-xs font-bold text-[#075e46]">
                        Purchase Review
                      </span>

                      <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        removed
                          ? "bg-red-50 text-red-700"
                          : "bg-slate-100 text-slate-600"
                      }`}>
                        {removed ? "Removed" : "Submitted"}
                      </span>

                    </div>

                    <h3 className="mt-5 text-lg font-extrabold text-slate-900">
                      {review.listingTitle}
                    </h3>

                    <div className="mt-3">
                      <Stars rating={review.rating} />
                    </div>

                    <div className="mt-4 flex-1 rounded-xl bg-[#f7faf8] p-4">

                      <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">
                        {review.comment || "No written feedback."}
                      </p>

                    </div>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">

                      <p className="text-xs text-slate-500">
                        {formatDate(review.createdAt)}
                      </p>

                      {review.orderId && (
                        <Link
                          href={`/dashboard/user/orders/${review.orderId}`}
                          className="rounded-lg bg-[#e8fff2] px-4 py-2 text-xs font-bold text-[#075e46] transition hover:bg-[#075e46] hover:text-white"
                        >
                          View Order
                        </Link>
                      )}

                    </div>

                  </article>
                );
              })}

            </div>
          )}

        </>
      )}

    </div>
  );
}
