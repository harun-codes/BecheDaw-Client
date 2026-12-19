"use client";

import { useEffect, useState } from "react";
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
  fieldClass
} from "@/components/buyer/buyer-ui";

type Sale = {
  _id: string;
  listingId: string;
  listingTitle: string;
  listing?: Listing;
  buyer?: { name: string };
  amount: number;
  status: string;
  paymentStatus: string;
  refundStatus?: string;
  shippingAddress?: string | Record<string, unknown>;
  createdAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
};

type SalesResponse = {
  success: boolean;
  orders: Sale[];
  pagination: {
    page: number;
    total: number;
    totalPages: number;
  };
};

const statuses = [
  "all", "pending", "confirmed", "shipped",
  "delivered", "cancelled", "refunded"
];

function formatAddress(address?: Sale["shippingAddress"]) {
  if (!address) return "Not available";

  if (typeof address === "string") return address;

  return Object.values(address)
    .filter((value) => typeof value === "string")
    .join(", ") || "Not available";
}

export default function MySalesPage() {
  const [data, setData] = useState<SalesResponse | null>(null);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [actionError, setActionError] = useState("");
  const [selected, setSelected] = useState<Sale | null>(null);
  const [shipping, setShipping] = useState(false);
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadSales() {
      try {
        const params = new URLSearchParams({
          search: query,
          status,
          page: String(page)
        });

        const result = await apiRequest<SalesResponse>(
          `/seller/sales?${params}`,
          { signal: controller.signal }
        );

        if (controller.signal.aborted) return;

        if (!result.success) {
          throw new Error("Unable to retrieve sales");
        }

        setData(result);
        setError("");
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load sales"
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadSales();

    return () => controller.abort();
  }, [query, status, page, requestKey]);

  function refresh() {
    setLoading(true);
    setError("");
    setRequestKey((value) => value + 1);
  }

  async function markAsShipped() {
    if (!selected || shipping) return;

    setShipping(true);
    setActionError("");
    setFeedback("");

    try {
      const result = await apiRequest<{
        success: boolean;
        message?: string;
      }>(`/seller/sales/${selected._id}/ship`, {
        method: "PATCH"
      });

      if (!result.success) {
        throw new Error(result.message || "Unable to update order");
      }

      setFeedback(result.message || "Order marked as shipped.");
      setSelected(null);
      setPage(1);
      refresh();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Unable to ship order"
      );
    } finally {
      setShipping(false);
    }
  }

  const orders = data?.orders ?? [];
  const totalPages = data?.pagination.totalPages ?? 1;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-br from-[#103f32] to-[#087457] p-6 text-white shadow-lg sm:p-9">
        <p className="text-xs font-bold uppercase tracking-widest text-emerald-100">
          Order Management
        </p>

        <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">
          My Sales
        </h2>

        <p className="mt-3 text-sm leading-7 text-emerald-50/80">
          Manage customer orders, track payments and update shipments.
        </p>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900">
              Received Orders
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {loading || error
                ? "—"
                : data?.pagination.total ?? 0} orders found
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={refresh}
            className={secondaryButton}
          >
            Refresh
          </button>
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
            maxLength={100}
            aria-label="Search orders"
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order, product or buyer..."
            className={fieldClass}
          />

          <select
            value={status}
            aria-label="Filter order status"
            onChange={(e) => {
              setLoading(true);
              setPage(1);
              setStatus(e.target.value);
            }}
            className={`${fieldClass} capitalize`}
          >
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item === "all" ? "All Statuses" : item}
              </option>
            ))}
          </select>

          <button type="submit" className={primaryButton}>
            Search
          </button>
        </form>
      </section>

      {feedback && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          {feedback}
        </div>
      )}

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} retry={refresh} />
      ) : orders.length === 0 ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e8fff2] text-3xl font-bold text-[#075e46]">
            ▣
          </div>

          <h3 className="mt-5 text-xl font-extrabold text-slate-900">
            No Orders Found
          </h3>

          <p className="mt-2 text-sm text-slate-500">
            Customer orders for your listings will appear here.
          </p>
        </section>
      ) : (
        <>
          {orders.map((order) => {
            const canShip =
              order.status === "confirmed" &&
              order.paymentStatus === "paid" &&
              !["pending", "approved"].includes(
                order.refundStatus || ""
              );

            return (
              <article
                key={order._id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-[#f7faf8] px-5 py-4">
                  <div>
                    <p className="text-xs text-slate-500">
                      Order ID
                    </p>

                    <p className="mt-1 font-bold text-slate-900">
                      #{order._id.slice(-8).toUpperCase()}
                    </p>
                  </div>

                  <p className="text-xs text-slate-500">
                    {formatDate(order.createdAt)}
                  </p>
                </div>

                <div className="p-5">
                  <div className="flex flex-col gap-5 xl:flex-row xl:items-center">
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                      <ProductImage
                        listing={order.listing}
                        className="h-20 w-20 shrink-0"
                      />

                      <div>
                        <h3 className="font-extrabold text-slate-900">
                          {order.listingTitle}
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                          Buyer: {order.buyer?.name || "Marketplace Buyer"}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3">
                      <div>
                        <p className="mb-2 text-xs text-slate-500">
                          Amount
                        </p>

                        <p className="font-extrabold text-[#075e46]">
                          {money(order.amount)}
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
                  </div>

                  <details className="mt-5 rounded-xl border border-slate-200 bg-[#f7faf8] p-4">
                    <summary className="cursor-pointer text-sm font-bold text-[#075e46]">
                      View Order Details
                    </summary>

                    <div className="mt-4 grid gap-4 text-sm text-slate-600 sm:grid-cols-2">
                      <div>
                        <p className="font-bold text-slate-900">
                          Shipping Address
                        </p>

                        <p className="mt-2 break-words leading-6">
                          {formatAddress(order.shippingAddress)}
                        </p>
                      </div>

                      <div className="space-y-3">
                        <p>
                          <strong>Shipped:</strong>{" "}
                          {formatDate(order.shippedAt)}
                        </p>

                        <p>
                          <strong>Delivered:</strong>{" "}
                          {formatDate(order.deliveredAt)}
                        </p>

                        {order.refundStatus && (
                          <div className="flex items-center gap-2">
                            <strong>Refund:</strong>
                            <StatusBadge status={order.refundStatus} />
                          </div>
                        )}
                      </div>
                    </div>
                  </details>

                  {canShip && (
                    <div className="mt-5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setSelected(order);
                          setActionError("");
                        }}
                        className={primaryButton}
                      >
                        Mark as Shipped
                      </button>
                    </div>
                  )}

                  {order.status === "shipped" && (
                    <p className="mt-4 rounded-xl bg-blue-50 p-3 text-sm text-blue-700">
                      Waiting for buyer delivery confirmation.
                    </p>
                  )}
                </div>
              </article>
            );
          })}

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

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="shipment-title"
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4"
        >
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#e8fff2] text-3xl font-bold text-[#075e46]">
              ✓
            </div>

            <h3
              id="shipment-title"
              className="mt-5 text-center text-xl font-extrabold text-slate-900"
            >
              Confirm Shipment
            </h3>

            <p className="mt-3 text-center font-semibold text-slate-700">
              {selected.listingTitle}
            </p>

            <p className="mt-3 text-center text-sm leading-6 text-slate-500">
              Confirm only after dispatching the product to the buyer.
            </p>

            {actionError && (
              <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {actionError}
              </p>
            )}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={shipping}
                onClick={() => setSelected(null)}
                className={secondaryButton}
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={shipping}
                onClick={() => void markAsShipped()}
                className={primaryButton}
              >
                {shipping ? "Updating..." : "Confirm Shipment"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}