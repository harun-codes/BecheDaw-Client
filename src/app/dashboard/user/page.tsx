"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/components/providers/auth-provider";
import { useWishlistSync } from "@/hooks/use-wishlist-sync";
import { ArrowLeft } from "lucide-react";

type Statistics = {
  totalOrders: number;
  totalSpent: number;
  pendingOrders: number;
  completedOrders: number;
  wishlistCount: number;
};

type RecentOrder = {
  _id: string;
  listingId?: string;
  listingTitle: string;
  amount: number;
  status?: string;
  paymentStatus?: string;
  createdAt?: string;
};

type RecentReview = {
  _id: string;
  listingId?: string;
  orderId?: string;
  listingTitle: string;
  rating: number;
  comment?: string;
  createdAt?: string;
};

type DashboardResponse = {
  success: boolean;
  statistics: Statistics;
  recentOrders: RecentOrder[];
  recentReviews: RecentReview[];
  message?: string;
};

type IconName =
  | "orders"
  | "wallet"
  | "heart"
  | "clock"
  | "check"
  | "arrow"
  | "refresh"
  | "star";

const iconPaths: Record<IconName, string[]> = {
  orders: ["M4 8h16l-1 13H5L4 8Z", "M9 8V6a3 3 0 0 1 6 0v2"],
  wallet: ["M3 6h18v15H3z", "M3 6V4h15v2", "M15 11h6v5h-6z"],
  heart: [
    "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z",
  ],
  clock: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z", "M12 6v6l4 2"],
  check: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z", "m8 12 3 3 5-6"],
  arrow: ["M5 12h14", "m12 5 7 7-7 7"],
  refresh: ["M20 7v5h-5", "M20 12a8 8 0 1 0-2 5"],
  star: [
    "m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z",
  ],
};

function Icon({
  name,
  className = "h-6 w-6",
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
      {iconPaths[name].map((path, index) => (
        <path key={index} d={path} />
      ))}
    </svg>
  );
}

function formatAmount(value: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status?: string }) {
  const normalized = status?.toLowerCase() || "unknown";

  const styles: Record<string, string> = {
    paid: "bg-emerald-50 text-emerald-700",
    delivered: "bg-emerald-50 text-emerald-700",
    confirmed: "bg-blue-50 text-blue-700",
    shipped: "bg-violet-50 text-violet-700",
    pending: "bg-amber-50 text-amber-700",
    unpaid: "bg-amber-50 text-amber-700",
    failed: "bg-red-50 text-red-700",
    cancelled: "bg-red-50 text-red-700",
    refunded: "bg-slate-100 text-slate-600",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
        styles[normalized] || "bg-slate-100 text-slate-600"
      }`}
    >
      {normalized.replace(/-/g, " ")}
    </span>
  );
}

function StatCard({
  title,
  value,
  description,
  icon,
  color,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: IconName;
  color: string;
}) {
  return (
    <article className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#075e46]/30 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-600">{title}</p>

        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}
        >
          <Icon name={icon} />
        </span>
      </div>

      <h3 className="mt-4 break-words text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        {value}
      </h3>

      <p className="mt-2 text-xs leading-6 text-slate-500">{description}</p>
    </article>
  );
}

function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard statistics"
      className="space-y-6"
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="h-4 w-28 rounded bg-slate-200" />
            <div className="mt-5 h-9 w-24 rounded bg-slate-200" />
            <div className="mt-4 h-3 w-36 rounded bg-slate-100" />
          </div>
        ))}
      </div>

      <div className="h-80 animate-pulse rounded-2xl bg-slate-200" />
    </div>
  );
}

function EmptyState({
  icon,
  title,
  description,
}: {
  icon: IconName;
  title: string;
  description: string;
}) {
  return (
    <div className="px-5 py-12 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8fff2] text-[#075e46]">
        <Icon name={icon} className="h-7 w-7" />
      </span>

      <h3 className="mt-4 font-bold text-slate-900">{title}</h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
        {description}
      </p>
    </div>
  );
}

export default function BuyerDashboardPage() {
  const { data: session } = useAuth();

  const [data, setData] = useState<DashboardResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestKey, setRequestKey] = useState(0);
  useWishlistSync(setRequestKey);

  const firstName = session?.user?.name?.trim().split(/\s+/)[0] || "Buyer";

  useEffect(() => {
    let active = true;

    const controller = new AbortController();

    const loadDashboard = async () => {
      try {
        const response = await apiRequest<DashboardResponse>(
          "/buyer/dashboard",
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          },
        );

        if (
          !response.success ||
          !response.statistics ||
          !Array.isArray(response.recentOrders) ||
          !Array.isArray(response.recentReviews)
        ) {
          throw new Error(
            response.message || "Unable to load dashboard information.",
          );
        }

        if (!active) return;

        setData(response);
        setError("");
      } catch (err) {
        if (!active || controller.signal.aborted) return;

        setError(err instanceof Error ? err.message : "Something went wrong.");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadDashboard();

    return () => {
      active = false;
      controller.abort();
    };
  }, [requestKey]);

  const refreshDashboard = () => {
    setLoading(true);
    setError("");
    setRequestKey((current) => current + 1);
  };

  const statistics = data?.statistics;

  return (
    <div className="space-y-7">
      <Link
        href="/"
        className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#172033] shadow-sm transition-all hover:border-emerald-200 hover:bg-[#e8fff2] hover:text-[#075e46]"
      >
        <ArrowLeft size={18} />
        Back to Home
      </Link>
      
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#103f32] via-[#075e46] to-[#087b5b] p-6 text-white shadow-lg shadow-[#075e46]/10 sm:p-9">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/10" />

        <div className="pointer-events-none absolute -right-4 -top-8 h-40 w-40 rounded-full border border-white/10" />

        <div className="relative flex flex-col justify-between gap-6 xl:flex-row xl:items-center">
          <div>
            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-emerald-50">
              Your Marketplace Account
            </span>

            <h2 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Welcome back, {firstName}!
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7 text-emerald-50/80 sm:text-base">
              Track your orders, discover great products and manage your
              marketplace activities from one convenient place.
            </p>
          </div>

          <Link
            href="/listings"
            className="inline-flex h-12 w-fit shrink-0 items-center justify-center gap-3 rounded-xl bg-white px-6 text-sm font-bold text-[#075e46] transition hover:bg-[#e8fff2]"
          >
            Browse Marketplace
            <Icon name="arrow" className="h-5 w-5" />
          </Link>
        </div>
      </section>

      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
              Account Overview
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              A summary of your marketplace activity.
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={refreshDashboard}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-[#075e46] transition hover:border-[#075e46]/30 hover:bg-[#e8fff2] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Icon
              name="refresh"
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>

        {error && !loading && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center"
          >
            <h3 className="font-bold text-red-800">Unable to Load Dashboard</h3>

            <p className="mt-2 text-sm text-red-700">{error}</p>

            <button
              type="button"
              onClick={refreshDashboard}
              className="mt-4 rounded-xl bg-[#075e46] px-6 py-3 text-sm font-bold text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {loading && <DashboardSkeleton />}

        {!loading && !error && statistics && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <StatCard
              title="Total Orders"
              value={statistics.totalOrders}
              description="All orders placed from your account."
              icon="orders"
              color="bg-[#e8fff2] text-[#075e46]"
            />

            <StatCard
              title="Total Amount Spent"
              value={formatAmount(statistics.totalSpent)}
              description="Paid, non-refunded order value."
              icon="wallet"
              color="bg-blue-50 text-blue-700"
            />

            <StatCard
              title="Wishlist Items"
              value={statistics.wishlistCount ?? 0}
              description="Products saved for later."
              icon="heart"
              color="bg-rose-50 text-rose-600"
            />

            <StatCard
              title="Pending Orders"
              value={statistics.pendingOrders}
              description="Orders waiting to be completed."
              icon="clock"
              color="bg-amber-50 text-amber-700"
            />

            <StatCard
              title="Completed Orders"
              value={statistics.completedOrders}
              description="Successfully delivered orders."
              icon="check"
              color="bg-emerald-50 text-emerald-700"
            />
          </div>
        )}
      </section>

      {!loading && !error && data && (
        <>
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 p-5 sm:p-6">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Recent Orders
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Your latest marketplace purchases.
                </p>
              </div>

              <Link
                href="/dashboard/user/orders"
                className="inline-flex items-center gap-2 rounded-xl bg-[#e8fff2] px-4 py-2.5 text-sm font-bold text-[#075e46] transition hover:bg-[#075e46] hover:text-white"
              >
                View All Orders
                <Icon name="arrow" className="h-4 w-4" />
              </Link>
            </div>

            {data.recentOrders.length === 0 ? (
              <EmptyState
                icon="orders"
                title="No Orders Yet"
                description="Your recent orders will appear here after you make a purchase."
              />
            ) : (
              <div className="w-full min-w-0 max-w-full overflow-x-auto overscroll-x-contain">
                <table className="w-full min-w-[750px] text-left text-sm">
                  <thead className="bg-[#f7faf8] text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Order ID</th>
                      <th className="px-5 py-4">Product</th>
                      <th className="px-5 py-4">Amount</th>
                      <th className="px-5 py-4">Payment</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Date</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {data.recentOrders.map((order) => (
                      <tr
                        key={order._id}
                        className="transition hover:bg-[#f7faf8]"
                      >
                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-600">
                          #{order._id.slice(-8).toUpperCase()}
                        </td>

                        <td className="max-w-[240px] px-5 py-4 font-semibold text-slate-900">
                          {order.listingTitle}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 font-bold text-[#075e46]">
                          {formatAmount(order.amount)}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={order.paymentStatus} />
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={order.status} />
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                          {formatDate(order.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5 sm:p-6">
              <h2 className="text-lg font-extrabold text-slate-900">
                Recent Reviews
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Feedback you have shared with the community.
              </p>
            </div>

            {data.recentReviews.length === 0 ? (
              <EmptyState
                icon="star"
                title="No Reviews Yet"
                description="Your reviews will appear here after you review delivered orders."
              />
            ) : (
              <div className="grid gap-4 p-5 md:grid-cols-2 xl:grid-cols-3">
                {data.recentReviews.map((review) => (
                  <article
                    key={review._id}
                    className="rounded-xl border border-slate-200 bg-[#f7faf8] p-5"
                  >
                    <h3 className="line-clamp-2 font-bold text-slate-900">
                      {review.listingTitle}
                    </h3>

                    <div
                      aria-label={`${review.rating} out of 5 stars`}
                      className="mt-3 flex gap-1 text-lg text-amber-500"
                    >
                      {Array.from({ length: 5 }).map((_, index) => (
                        <span key={index}>
                          {index < review.rating ? "★" : "☆"}
                        </span>
                      ))}
                    </div>

                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">
                      {review.comment || "No written feedback."}
                    </p>

                    <p className="mt-4 text-xs text-slate-500">
                      {formatDate(review.createdAt)}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
