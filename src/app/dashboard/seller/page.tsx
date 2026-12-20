"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/components/providers/auth-provider";

import {
  LoadingState,
  ErrorState,
  StatusBadge,
  money,
  formatDate,
  secondaryButton
} from "@/components/buyer/buyer-ui";
import { ArrowLeft} from "lucide-react";
import Link from "next/link";

type Statistics = {
  totalListings: number;
  activeListings: number;
  pendingListings: number;
  soldListings: number;
  totalViews: number;
  totalOrders: number;
  totalRevenue: number;
  pendingShipments: number;
  deliveredOrders: number;
};

type DashboardData = {
  success: boolean;
  statistics: Statistics;
  statusDistribution: {
    status: string;
    count: number;
  }[];
  popularCategories: {
    name: string;
    count: number;
  }[];
  monthlyTrends: {
    month: string;
    orders: number;
    revenue: number;
  }[];
  recentOrders: {
    _id: string;
    listingTitle: string;
    amount: number;
    status: string;
    paymentStatus: string;
    createdAt: string;
  }[];
};

function StatCard({
  title,
  value,
  icon,
  color
}: {
  title: string;
  value: string | number;
  icon: string;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-600">
          {title}
        </p>

        <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl font-bold ${color}`}>
          {icon}
        </span>
      </div>

      <h3 className="mt-4 break-words text-2xl font-extrabold text-slate-900">
        {value}
      </h3>
    </div>
  );
}

function TrendChart({
  title,
  data,
  currency = false
}: {
  title: string;
  data: { month: string; value: number }[];
  currency?: boolean;
}) {
  const max = Math.max(1, ...data.map((item) => item.value));

  return (
    <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h3 className="text-lg font-extrabold text-slate-900">
        {title}
      </h3>

      <p className="mt-1 text-xs text-slate-500">
        Last six months
      </p>

      <div className="mt-6 w-full min-w-0 max-w-full overflow-x-auto overscroll-x-contain">
          <div className="flex h-52 min-w-[300px] items-end gap-2 sm:gap-3">
          {data.map((item) => (
            <div
              key={item.month}
              className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2"
            >
              <p className="max-w-full break-words text-center text-[10px] font-bold text-slate-600">
                {currency ? money(item.value) : item.value}
              </p>

              <div className="flex h-36 w-full items-end justify-center rounded-t-lg bg-[#f0f7f3]">
                <div
                  title={String(item.value)}
                  style={{
                    height: `${Math.max(0, item.value) / max * 100}%`
                  }}
                  className="w-full max-w-10 rounded-t-lg bg-[#075e46] transition-all duration-500"
                />
              </div>

              <span className="text-xs font-medium text-slate-500">
                {new Date(`${item.month}-01T00:00:00Z`).toLocaleDateString(
                  "en-GB",
                  {
                    month: "short",
                    timeZone: "UTC"
                  }
                )}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Distribution({
  title,
  items
}: {
  title: string;
  items: { name: string; count: number }[];
}) {
  const max = Math.max(1, ...items.map((item) => item.count));

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h3 className="text-lg font-extrabold text-slate-900">
        {title}
      </h3>

      <div className="mt-6 space-y-5">
        {items.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No data available yet.
          </p>
        ) : (
          items.map((item) => (
            <div key={item.name}>
              <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                <span className="font-medium capitalize text-slate-600">
                  {item.name}
                </span>

                <span className="font-bold text-[#075e46]">
                  {item.count}
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-[#e8fff2]">
                <div
                  style={{
                    width: `${item.count / max * 100}%`
                  }}
                  className="h-full rounded-full bg-[#075e46] transition-all duration-500"
                />
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default function SellerDashboardPage() {
  const { data: session } = useAuth();

  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestKey, setRequestKey] = useState(0);

  const firstName =
    session?.user?.name?.trim().split(/\s+/)[0] || "Seller";

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      try {
        const result = await apiRequest<DashboardData>(
          "/seller/overview",
          { signal: controller.signal }
        );

        if (controller.signal.aborted) return;

        if (!result.success || !result.statistics) {
          throw new Error("Unable to load seller overview");
        }

        setData(result);
        setError("");
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load dashboard"
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => controller.abort();
  }, [requestKey]);

  function refresh() {
    setLoading(true);
    setError("");
    setRequestKey((value) => value + 1);
  }

  const stats = data?.statistics;

  return (
    
    <div className="space-y-7">

        <Link
  href="/"
  className="inline-flex w-fit min-h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-base font-semibold text-[#172033] shadow-sm transition-all duration-200 hover:border-emerald-300 hover:bg-[#e8fff2] hover:text-[#075e46]"
>
  <ArrowLeft className="h-5 w-5 shrink-0" />
  <span className="text-base font-semibold">
    Back to Home
  </span>
</Link>


      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#103f32] via-[#075e46] to-[#087457] p-6 text-white shadow-lg sm:p-9">
        
        
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/15" />

        <div className="relative">
          <span className="rounded-full bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider">
            Seller Workspace
          </span>

          <h2 className="mt-6 text-3xl font-extrabold sm:text-4xl">
            Welcome back, {firstName}!
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-7 text-emerald-50/80">
            Monitor your products, track sales performance
            and grow your marketplace business.
          </p>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">
            Business Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Your marketplace performance at a glance.
          </p>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className={secondaryButton}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} retry={refresh} />
      ) : data && stats ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[
              {
                title: "Total Listings",
                value: stats.totalListings,
                icon: "▦",
                color: "bg-[#e8fff2] text-[#075e46]"
              },
              {
                title: "Active Listings",
                value: stats.activeListings,
                icon: "✓",
                color: "bg-emerald-50 text-emerald-700"
              },
              {
                title: "Pending Listings",
                value: stats.pendingListings,
                icon: "◷",
                color: "bg-amber-50 text-amber-700"
              },
              {
                title: "Sold Listings",
                value: stats.soldListings,
                icon: "▣",
                color: "bg-blue-50 text-blue-700"
              },
              {
                title: "Total Orders",
                value: stats.totalOrders,
                icon: "≡",
                color: "bg-violet-50 text-violet-700"
              },
              {
                title: "Sales Revenue",
                value: money(stats.totalRevenue),
                icon: "৳",
                color: "bg-[#e8fff2] text-[#075e46]"
              },
              {
                title: "Pending Shipments",
                value: stats.pendingShipments,
                icon: "◷",
                color: "bg-orange-50 text-orange-700"
              },
              {
                title: "Delivered Orders",
                value: stats.deliveredOrders,
                icon: "✓",
                color: "bg-emerald-50 text-emerald-700"
              },
              {
                title: "Total Product Views",
                value: stats.totalViews,
                icon: "◎",
                color: "bg-sky-50 text-sky-700"
              }
            ].map((item) => (
              <StatCard key={item.title} {...item} />
            ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <TrendChart
              title="Monthly Sales Revenue"
              currency
              data={data.monthlyTrends.map((item) => ({
                month: item.month,
                value: item.revenue
              }))}
            />

            <TrendChart
              title="Monthly Orders"
              data={data.monthlyTrends.map((item) => ({
                month: item.month,
                value: item.orders
              }))}
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <Distribution
              title="Listing Status Distribution"
              items={data.statusDistribution.map((item) => ({
                name: item.status,
                count: item.count
              }))}
            />

            <Distribution
              title="Popular Categories"
              items={data.popularCategories}
            />
          </div>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-6">
              <h3 className="text-lg font-extrabold text-slate-900">
                Recent Orders
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Latest orders received for your listings.
              </p>
            </div>

            {data.recentOrders.length === 0 ? (
              <div className="px-5 py-14 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8fff2] text-2xl text-[#075e46]">
                  ▣
                </div>

                <h4 className="mt-4 font-bold text-slate-900">
                  No Orders Yet
                </h4>

                <p className="mt-2 text-sm text-slate-500">
                  New customer orders will appear here.
                </p>
              </div>
            ) : (
            <div className="w-full min-w-0 max-w-full overflow-x-auto overscroll-x-contain">
                <table className="w-full min-w-[750px] text-left text-sm">
                  <thead className="bg-[#f7faf8] text-xs uppercase text-slate-500">
                    <tr>
                      {[
                        "Order ID",
                        "Product",
                        "Amount",
                        "Payment",
                        "Status",
                        "Date"
                      ].map((label) => (
                        <th key={label} className="px-5 py-4">
                          {label}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {data.recentOrders.map((order) => (
                      <tr
                        key={order._id}
                        className="hover:bg-[#f7faf8]"
                      >
                        <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-600">
                          #{order._id.slice(-8).toUpperCase()}
                        </td>

                        <td className="px-5 py-4 font-bold text-slate-900">
                          {order.listingTitle}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 font-bold text-[#075e46]">
                          {money(order.amount)}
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
        </>
      ) : null}
    </div>
  );
}