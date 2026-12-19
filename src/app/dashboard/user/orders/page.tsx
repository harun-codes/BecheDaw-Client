
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api-client";

import {
  type Order,
  ProductImage,
  StatusBadge,
  EmptyState,
  LoadingState,
  ErrorState,
  money,
  formatDate,
  primaryButton,
  secondaryButton,
  fieldClass
} from "@/components/buyer/buyer-ui";

type OrdersResponse = {
  success: boolean;
  orders: Order[];
  pagination: {
    page: number;
    total: number;
    totalPages: number;
  };
};

const statuses = [
  "all",
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded"
];

export default function MyOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadOrders() {
      try {
        const params = new URLSearchParams({
          page: String(page),
          status
        });

        const result = await apiRequest<OrdersResponse>(
          `/buyer/orders?${params}`,
          { signal: controller.signal }
        );

        if (controller.signal.aborted) return;

        if (!result.success) {
          throw new Error("Unable to retrieve orders");
        }

        setOrders(result.orders);
        setTotal(result.pagination.total);
        setTotalPages(result.pagination.totalPages);
        setError("");
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to retrieve orders"
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadOrders();

    return () => controller.abort();
  }, [page, status, requestKey]);

  function refresh() {
    setLoading(true);
    setError("");
    setRequestKey((value) => value + 1);
  }

  function changePage(value: number) {
    setLoading(true);
    setError("");
    setPage(value);
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

        <span className="text-xs font-bold uppercase tracking-widest text-[#075e46]">
          Purchase History
        </span>

        <h2 className="mt-3 text-3xl font-extrabold text-slate-900">
          My Orders
        </h2>

        <p className="mt-2 text-sm leading-6 text-slate-600">
          Track your purchases, payment information and delivery status.
        </p>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">

        <div className="flex items-center gap-3">
          <span className="text-2xl font-extrabold text-[#075e46]">
            {loading || error ? "—" : total}
          </span>

          <span className="text-sm font-medium text-slate-600">
            Orders found
          </span>
        </div>

        <div className="flex w-full gap-3 sm:w-auto">
          <select
            aria-label="Filter orders by status"
            value={status}
            onChange={(event) => {
              setLoading(true);
              setError("");
              setStatus(event.target.value);
              setPage(1);
            }}
            className={`${fieldClass} capitalize sm:w-44`}
          >
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item === "all" ? "All Statuses" : item}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className={secondaryButton}
          >
            Refresh
          </button>
        </div>
      </section>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} retry={refresh} />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No Orders Found"
          description="Your purchases will appear here once you place an order."
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order._id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-[#f7faf8] px-5 py-3">
                <div>
                  <p className="text-xs text-slate-500">
                    Order ID
                  </p>

                  <p className="mt-1 text-sm font-bold text-slate-900">
                    #{order._id.slice(-8).toUpperCase()}
                  </p>
                </div>

                <p className="text-xs text-slate-600">
                  {formatDate(order.createdAt)}
                </p>
              </div>

              <div className="flex flex-col gap-5 p-5 xl:flex-row xl:items-center">

                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <ProductImage
                    listing={order.listing}
                    className="h-20 w-20 shrink-0"
                  />

                  <div className="min-w-0">
                    <h3 className="line-clamp-2 font-bold text-slate-900">
                      {order.listingTitle ||
                        order.listing?.title ||
                        "Marketplace Product"}
                    </h3>

                    <p className="mt-2 text-sm text-slate-500">
                      {order.seller?.businessName ||
                        order.seller?.name ||
                        "Community Seller"}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  <div>
                    <p className="mb-2 text-xs text-slate-500">
                      Amount
                    </p>
                    <p className="font-bold text-[#075e46]">
                      {money(order.amount ?? order.totalAmount)}
                    </p>
                  </div>

                  <div>
                    <p className="mb-2 text-xs text-slate-500">
                      Payment
                    </p>
                    <StatusBadge status={order.paymentStatus} />
                  </div>

                  <div>
                    <p className="mb-2 text-xs text-slate-500">
                      Order Status
                    </p>
                    <StatusBadge status={order.status} />
                  </div>
                </div>

                <Link
                  href={`/dashboard/user/orders/${order._id}`}
                  className={primaryButton}
                >
                  View Details
                </Link>
              </div>
            </article>
          ))}

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <button
              type="button"
              disabled={page === 1}
              onClick={() => changePage(page - 1)}
              className={secondaryButton}
            >
              Previous
            </button>

            <span className="text-sm font-medium text-slate-600">
              {page} of {totalPages}
            </span>

            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => changePage(page + 1)}
              className={secondaryButton}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
