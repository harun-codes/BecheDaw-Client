"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api-client";

type ListingImage = string | { url?: string };

type Purchase = {
  _id: string;
  orderId?: string;
  listingId?: string;
  buyerId?: string;
  sellerId?: string;
  title?: string;
  listingTitle?: string;
  listingImage?: ListingImage;
  price?: number | string;
  amount?: number | string;
  totalAmount?: number | string;
  quantity?: number;
  status?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  deliveryStatus?: string;
  refundStatus?: string;
  isReviewed?: boolean;
  reviewId?: string;
  createdAt?: string;
  updatedAt?: string;
  deliveredAt?: string;
  listing?: {
    _id?: string;
    title?: string;
    images?: ListingImage[];
    image?: ListingImage;
    price?: number | string;
    condition?: string;
    location?: string;
    status?: string;
  };
  seller?: {
    _id?: string;
    name?: string;
    image?: string;
  };
};

type PurchasesResponse = {
  success: boolean;
  message?: string;
  total: number;
  orders: Purchase[];
};

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#075e46] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#064936] disabled:cursor-not-allowed disabled:opacity-60";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#075e46] hover:text-[#075e46] disabled:cursor-not-allowed disabled:opacity-50";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#075e46] focus:ring-4 focus:ring-emerald-50";

const ITEMS_PER_PAGE = 6;

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0
  }).format(value);
}

function formatDate(value?: string) {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(date);
}

function normalize(value?: string) {
  return value?.trim().toLowerCase() || "unknown";
}

function formatLabel(value?: string) {
  if (!value) return "Not available";

  return value
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getAmount(order: Purchase) {
  const value =
    order.totalAmount ??
    order.amount ??
    (order.price != null
      ? Number(order.price) * (order.quantity ?? 1)
      : null);

  if (value === null || value === "") return null;

  const amount = Number(value);

  return Number.isFinite(amount) ? amount : null;
}

function getTitle(order: Purchase) {
  return (
    order.listingTitle ||
    order.title ||
    order.listing?.title ||
    "Product unavailable"
  );
}

function getImage(order: Purchase) {
  const image =
    order.listingImage ||
    order.listing?.images?.[0] ||
    order.listing?.image;

  if (typeof image === "string") {
    return image;
  }

  return image?.url || "";
}

function getDeliveryStatus(order: Purchase) {
  return order.deliveryStatus || order.status;
}

function getStatusClass(status?: string) {
  switch (normalize(status)) {
    case "paid":
    case "completed":
    case "delivered":
    case "successful":
    case "approved":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";

    case "pending":
    case "processing":
    case "requested":
    case "unpaid":
      return "bg-amber-50 text-amber-700 ring-amber-200";

    case "confirmed":
    case "shipped":
    case "in_transit":
      return "bg-blue-50 text-blue-700 ring-blue-200";

    case "cancelled":
    case "canceled":
    case "failed":
    case "rejected":
      return "bg-rose-50 text-rose-700 ring-rose-200";

    case "refunded":
      return "bg-purple-50 text-purple-700 ring-purple-200";

    default:
      return "bg-slate-100 text-slate-600 ring-slate-200";
  }
}

function StatusBadge({ status }: { status?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${getStatusClass(
        status
      )}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />

      {formatLabel(status)}
    </span>
  );
}

function ProductImage({ order }: { order: Purchase }) {
  const image = getImage(order);
  const [failedImage, setFailedImage] = useState("");

  return (
    <div className="flex h-44 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-100 bg-slate-100 sm:h-28 sm:w-32">
      {image && image !== failedImage ? (
        <img
          src={image}
          alt={getTitle(order)}
          loading="lazy"
          onError={() => setFailedImage(image)}
          className="h-full w-full object-cover transition duration-300 hover:scale-105"
        />
      ) : (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="h-10 w-10 text-slate-400"
        >
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <path d="m21 15-5-5L5 21" />
        </svg>
      )}
    </div>
  );
}

function DetailItem({
  label,
  value
}: {
  label: string;
  value: string | number;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-slate-500">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
        {value}
      </p>
    </div>
  );
}

function PurchasesSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-10 w-56 rounded-xl bg-slate-200" />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-32 rounded-2xl bg-slate-200"
          />
        ))}
      </div>

      <div className="h-20 rounded-2xl bg-slate-200" />

      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="h-56 rounded-2xl bg-slate-200"
        />
      ))}
    </div>
  );
}

export default function SellerPurchasesPage() {
  const [orders, setOrders] = useState<Purchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [payment, setPayment] = useState("all");
  const [page, setPage] = useState(1);
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadPurchases() {
      try {
        const response = await apiRequest<PurchasesResponse>(
          "/seller/purchases"
        );

        if (!response.success || !Array.isArray(response.orders)) {
          throw new Error(
            response.message || "Unable to load purchases."
          );
        }

        if (active) {
          setOrders(response.orders);
          setError("");
        }
      } catch (error) {
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : "Something went wrong."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    loadPurchases();

    return () => {
      active = false;
    };
  }, [requestKey]);

  function refreshPurchases() {
    setRefreshing(true);
    setError("");
    setRequestKey((previous) => previous + 1);
  }

  function resetFilters() {
    setSearch("");
    setStatus("all");
    setPayment("all");
    setPage(1);
  }

  const statistics = useMemo(() => {
    const paidOrders = orders.filter(
      (order) => normalize(order.paymentStatus) === "paid"
    );

    const deliveredOrders = orders.filter(
      (order) =>
        normalize(getDeliveryStatus(order)) === "delivered"
    );

    const totalSpent = paidOrders.reduce((total, order) => {
      if (normalize(order.refundStatus) === "refunded") {
        return total;
      }

      return total + (getAmount(order) ?? 0);
    }, 0);

    return [
      {
        title: "Total Purchases",
        value: orders.length,
        description: "All purchase orders",
        color: "bg-[#e8fff2] text-[#075e46]",
        icon: (
          <>
            <path d="M6 6h15l-2 9H8L6 6Z" />
            <path d="M6 6 5 3H2" />
            <circle cx="9" cy="20" r="1" />
            <circle cx="18" cy="20" r="1" />
          </>
        )
      },
      {
        title: "Paid Orders",
        value: paidOrders.length,
        description: "Successful payments",
        color: "bg-blue-50 text-blue-600",
        icon: (
          <>
            <rect x="2" y="5" width="20" height="14" rx="3" />
            <path d="M2 10h20M6 15h4" />
          </>
        )
      },
      {
        title: "Delivered",
        value: deliveredOrders.length,
        description: "Received products",
        color: "bg-purple-50 text-purple-600",
        icon: (
          <>
            <path d="m12 3 9 5v8l-9 5-9-5V8l9-5Z" />
            <path d="m3 8 9 5 9-5M12 13v8M7.5 5.5l9 5" />
          </>
        )
      },
      {
        title: "Total Spent",
        value: formatMoney(totalSpent),
        description: "Paid purchase amount",
        color: "bg-amber-50 text-amber-600",
        icon: (
          <>
            <rect x="3" y="5" width="18" height="15" rx="3" />
            <path d="M3 9V6a3 3 0 0 1 3-3h11" />
            <path d="M21 11h-6a2 2 0 0 0 0 4h6" />
          </>
        )
      }
    ];
  }, [orders]);

  const orderStatuses = useMemo(() => {
    return Array.from(
      new Set(
        orders.map((order) => normalize(order.status))
      )
    ).sort();
  }, [orders]);

  const paymentStatuses = useMemo(() => {
    return Array.from(
      new Set(
        orders.map((order) => normalize(order.paymentStatus))
      )
    ).sort();
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return orders.filter((order) => {
      const searchableText = [
        getTitle(order),
        order._id,
        order.orderId,
        order.seller?.name,
        order.listing?.location
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(keyword);

      const matchesStatus =
        status === "all" ||
        normalize(order.status) === status;

      const matchesPayment =
        payment === "all" ||
        normalize(order.paymentStatus) === payment;

      return matchesSearch && matchesStatus && matchesPayment;
    });
  }, [orders, search, status, payment]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredOrders.length / ITEMS_PER_PAGE)
  );

  const currentPage = Math.min(page, totalPages);

  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;

  const visibleOrders = filteredOrders.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE
  );

  const hasFilters =
    search.trim() !== "" ||
    status !== "all" ||
    payment !== "all";

  if (loading) {
    return <PurchasesSkeleton />;
  }

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-[#075e46]">
            Seller Dashboard
          </p>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            My Purchases
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Track your purchases, payments and delivery updates.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={refreshPurchases}
            disabled={refreshing}
            className={secondaryButton}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`h-4 w-4 ${
                refreshing ? "animate-spin" : ""
              }`}
            >
              <path d="M3 12a9 9 0 0 1 15.4-6.4L21 8" />
              <path d="M21 3v5h-5" />
              <path d="M21 12a9 9 0 0 1-15.4 6.4L3 16" />
              <path d="M3 21v-5h5" />
            </svg>

            {refreshing ? "Refreshing..." : "Refresh"}
          </button>

          <Link href="/listings" className={primaryButton}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4"
            >
              <path d="M4 7h16l1 14H3L4 7Z" />
              <path d="M8 9V6a4 4 0 0 1 8 0v3" />
            </svg>

            Browse Products
          </Link>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5"
        >
          <p className="text-sm font-medium text-rose-700">
            {error}
          </p>

          <button
            type="button"
            onClick={refreshPurchases}
            disabled={refreshing}
            className="text-sm font-bold text-rose-700 hover:underline"
          >
            Try Again
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statistics.map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-200 hover:shadow-md"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-medium text-slate-500">
                {item.title}
              </p>

              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.color}`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  {item.icon}
                </svg>
              </div>
            </div>

            <h2 className="mt-4 break-words text-2xl font-bold text-slate-900">
              {item.value}
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {item.description}
            </p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1fr_190px_190px_auto]">
          <div className="relative">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 5 5" />
            </svg>

            <input
              type="search"
              aria-label="Search purchases"
              placeholder="Search product, seller or order ID..."
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              className={`${inputClass} pl-12`}
            />
          </div>

          <select
            aria-label="Filter by order status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className={inputClass}
          >
            <option value="all">All Order Status</option>

            {orderStatuses.map((item) => (
              <option key={item} value={item}>
                {formatLabel(item)}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by payment status"
            value={payment}
            onChange={(event) => {
              setPayment(event.target.value);
              setPage(1);
            }}
            className={inputClass}
          >
            <option value="all">All Payments</option>

            {paymentStatuses.map((item) => (
              <option key={item} value={item}>
                {formatLabel(item)}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={resetFilters}
            disabled={!hasFilters}
            className={secondaryButton}
          >
            Reset
          </button>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Purchase History
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {filteredOrders.length} purchase
              {filteredOrders.length !== 1 ? "s" : ""} found
            </p>
          </div>

          <span className="rounded-full bg-[#e8fff2] px-4 py-2 text-xs font-semibold text-[#075e46]">
            Newest First
          </span>
        </div>

        {!error && visibleOrders.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#e8fff2] text-[#075e46]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-10 w-10"
              >
                <path d="M4 7h16l1 14H3L4 7Z" />
                <path d="M8 9V6a4 4 0 0 1 8 0v3" />
                <path d="M9 14h6" />
              </svg>
            </div>

            <h3 className="mt-5 text-xl font-bold text-slate-900">
              {hasFilters
                ? "No matching purchases"
                : "No purchases yet"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              {hasFilters
                ? "Try changing your search or filter options."
                : "Discover great products from other sellers and start shopping today."}
            </p>

            <div className="mt-6">
              {hasFilters ? (
                <button
                  type="button"
                  onClick={resetFilters}
                  className={primaryButton}
                >
                  Clear Filters
                </button>
              ) : (
                <Link
                  href="/listings"
                  className={primaryButton}
                >
                  Start Shopping
                </Link>
              )}
            </div>
          </div>
        )}

        {visibleOrders.map((order) => {
          const amount = getAmount(order);

          const listingId =
            order.listing?._id || order.listingId;

          const reference = order.orderId || order._id;

          return (
            <article
              key={order._id}
              className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-emerald-200 hover:shadow-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-5 py-4 sm:px-6">
                <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2">
                  <div>
                    <p className="text-xs text-slate-500">
                      Order ID
                    </p>

                    <p
                      title={reference}
                      className="mt-1 text-sm font-bold text-slate-800"
                    >
                      #{reference.slice(-10).toUpperCase()}
                    </p>
                  </div>

                  <div className="hidden h-8 w-px bg-slate-200 sm:block" />

                  <div>
                    <p className="text-xs text-slate-500">
                      Order Date
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                </div>

                <StatusBadge status={order.status} />
              </div>

              <div className="p-5 sm:p-6">
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  <ProductImage order={order} />

                  <div className="min-w-0 flex-1">
                    <h3 className="line-clamp-2 text-lg font-bold text-slate-900">
                      {getTitle(order)}
                    </h3>

                    <p className="mt-2 break-words text-sm text-slate-500">
                      Sold by{" "}
                      <span className="font-semibold text-[#075e46]">
                        {order.seller?.name ||
                          "Seller unavailable"}
                      </span>
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {order.listing?.condition && (
                        <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                          {formatLabel(
                            order.listing.condition
                          )}
                        </span>
                      )}

                      {order.listing?.location && (
                        <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                          {order.listing.location}
                        </span>
                      )}

                      <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                        Qty: {order.quantity ?? 1}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 sm:text-right">
                    <p className="text-xs font-medium text-slate-500">
                      Order Amount
                    </p>

                    <p className="mt-1 text-xl font-bold text-[#075e46]">
                      {amount !== null
                        ? formatMoney(amount)
                        : "N/A"}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-4 rounded-xl bg-[#f7faf8] p-4 sm:grid-cols-3">
                  <div>
                    <p className="mb-2 text-xs font-medium text-slate-500">
                      Payment Status
                    </p>

                    <StatusBadge
                      status={order.paymentStatus}
                    />
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-medium text-slate-500">
                      Delivery Status
                    </p>

                    <StatusBadge
                      status={getDeliveryStatus(order)}
                    />
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-medium text-slate-500">
                      Payment Method
                    </p>

                    <p className="text-sm font-semibold text-slate-800">
                      {formatLabel(order.paymentMethod)}
                    </p>
                  </div>
                </div>

                <details className="group mt-5 rounded-xl border border-slate-200">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:text-[#075e46]">
                    View Order Details

                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-4 w-4 transition-transform group-open:rotate-180"
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </summary>

                  <div className="grid gap-5 border-t border-slate-100 p-4 sm:grid-cols-2 lg:grid-cols-3">
                    <DetailItem
                      label="Full Order ID"
                      value={reference}
                    />

                    <DetailItem
                      label="Product Name"
                      value={getTitle(order)}
                    />

                    <DetailItem
                      label="Seller Name"
                      value={
                        order.seller?.name || "Not available"
                      }
                    />

                    <DetailItem
                      label="Order Status"
                      value={formatLabel(order.status)}
                    />

                    <DetailItem
                      label="Payment Status"
                      value={formatLabel(order.paymentStatus)}
                    />

                    <DetailItem
                      label="Payment Method"
                      value={formatLabel(order.paymentMethod)}
                    />

                    <DetailItem
                      label="Order Amount"
                      value={
                        amount !== null
                          ? formatMoney(amount)
                          : "Not available"
                      }
                    />

                    <DetailItem
                      label="Refund Status"
                      value={
                        order.refundStatus
                          ? formatLabel(order.refundStatus)
                          : "No refund requested"
                      }
                    />

                    <DetailItem
                      label="Last Updated"
                      value={formatDate(order.updatedAt)}
                    />

                    {order.deliveredAt && (
                      <DetailItem
                        label="Delivered On"
                        value={formatDate(order.deliveredAt)}
                      />
                    )}
                  </div>
                </details>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-4 w-4 text-[#075e46]"
                    >
                      <path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6l-8-3Z" />
                      <path d="m8 12 3 3 5-6" />
                    </svg>

                    Bechedaw Marketplace
                  </div>

                  {listingId && order.listing && (
                    <Link
                      href={`/listings/${encodeURIComponent(
                        listingId
                      )}`}
                      className={secondaryButton}
                    >
                      View Product

                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                      >
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    </Link>
                  )}
                </div>
              </div>
            </article>
          );
        })}

        {totalPages > 1 && (
          <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row">
            <p className="text-sm text-slate-500">
              Showing {startIndex + 1}–
              {Math.min(
                startIndex + ITEMS_PER_PAGE,
                filteredOrders.length
              )}{" "}
              of {filteredOrders.length} purchases
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
                className={secondaryButton}
              >
                Previous
              </button>

              <span className="whitespace-nowrap text-sm font-semibold text-slate-700">
                {currentPage} / {totalPages}
              </span>

              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
                className={secondaryButton}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}