
"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";

import { RoleGuard } from "@/components/auth/role-guard";
import { apiRequest } from "@/lib/api-client";

type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

type PaymentStatus =
  | "unpaid"
  | "paid"
  | "failed"
  | "refunded";

type OrderParty = {
  name?: string;
  email?: string;
  phone?: string;
  address?: string;
  profileImage?: string;
  businessName?: string;
};

type ListingImage = string | {
  url?: string;
};

type OrderListing = {
  title?: string;
  images?: ListingImage[];
  price?: number | string;
  location?: string;
  condition?: string;
  status?: string;
};

type Order = {
  _id: string;
  buyerId?: string;
  sellerId?: string;
  listingId?: string;
  amount?: number | string;
  totalAmount?: number | string;
  quantity?: number;
  status?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  transactionId?: string;
  shippingAddress?: unknown;
  createdAt?: string;
  updatedAt?: string;
  buyer?: OrderParty | null;
  seller?: OrderParty | null;
  listing?: OrderListing | null;
  refundStatus?: string;
  refundReason?: string;
};

type OrdersResponse = {
  success: boolean;
  count: number;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  orders: Order[];
};

type OrderDetailsResponse = {
  success: boolean;
  order: Order;
};

const ORDER_STATUS_OPTIONS = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

const PAYMENT_STATUS_OPTIONS = [
  "unpaid",
  "paid",
  "failed",
  "refunded",
];

const formatPrice = (value?: number | string) => {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "N/A";
  }

  return `৳${new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 0,
  }).format(amount)}`;
};

const formatDate = (value?: string) => {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }

  return date.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatStatus = (value?: string) => {
  if (!value) return "Unknown";

  return value
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

const getOrderStatusStyle = (status?: string) => {
  const styles: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800",
    confirmed: "bg-blue-100 text-blue-800",
    shipped: "bg-violet-100 text-violet-800",
    delivered: "bg-green-100 text-green-800",
    cancelled: "bg-red-100 text-red-800",
    refunded: "bg-purple-100 text-purple-800",
  };

  return styles[status?.toLowerCase() ?? ""] ??
    "bg-gray-100 text-gray-700";
};

const getPaymentStatusStyle = (status?: string) => {
  const styles: Record<string, string> = {
    unpaid: "bg-amber-100 text-amber-800",
    paid: "bg-green-100 text-green-800",
    failed: "bg-red-100 text-red-800",
    refunded: "bg-purple-100 text-purple-800",
  };

  return styles[status?.toLowerCase() ?? ""] ??
    "bg-gray-100 text-gray-700";
};

const getListingImage = (listing?: OrderListing | null) => {
  const image = listing?.images?.[0];

  if (typeof image === "string") {
    return image;
  }

  return image?.url ?? "";
};

const getInitials = (name?: string) => {
  if (!name) return "NA";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
};

const formatAddress = (value: unknown): string => {
  if (!value) return "Not provided";

  if (typeof value === "string") {
    return value;
  }

  if (
    typeof value === "object" &&
    !Array.isArray(value)
  ) {
    const entries = Object.entries(
      value as Record<string, unknown>
    ).filter(
      ([, item]) =>
        item !== null &&
        item !== undefined &&
        typeof item !== "object" &&
        String(item).trim() !== ""
    );

    return entries.length
      ? entries
          .map(
            ([key, item]) =>
              `${formatStatus(key)}: ${String(item)}`
          )
          .join(" • ")
      : "Not provided";
  }

  return String(value);
};

function StatusBadge({
  status,
  type = "order",
}: {
  status?: string;
  type?: "order" | "payment";
}) {
  const className =
    type === "payment"
      ? getPaymentStatusStyle(status)
      : getOrderStatusStyle(status);

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${className}`}
    >
      {formatStatus(status)}
    </span>
  );
}

function DetailField({
  label,
  value,
}: {
  label: string;
  value?: string | number;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </p>
      <p className="mt-1 break-words text-sm font-semibold text-gray-800">
        {value === undefined || value === ""
          ? "Not provided"
          : value}
      </p>
    </div>
  );
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");

  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [selectedOrder, setSelectedOrder] =
    useState<Order | null>(null);

  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const detailRequestId = useRef(0);

  const loadOrders = useCallback(
    async (background = false) => {
      if (background) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const params = new URLSearchParams();

      params.set("page", String(page));
      params.set("limit", String(limit));

      if (search) {
        params.set("search", search);
      }

      if (statusFilter !== "all") {
        params.set("status", statusFilter);
      }

      if (paymentFilter !== "all") {
        params.set("paymentStatus", paymentFilter);
      }

      if (dateFrom) {
        params.set("dateFrom", dateFrom);
      }

      if (dateTo) {
        params.set("dateTo", dateTo);
      }

      try {
        const result = await apiRequest<OrdersResponse>(
          `/admin/orders?${params.toString()}`
        );

        setOrders(
          Array.isArray(result.orders)
            ? result.orders
            : []
        );

        setTotal(result.total ?? 0);
        setTotalPages(result.totalPages ?? 0);

      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to retrieve orders."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [
      page,
      limit,
      search,
      statusFilter,
      paymentFilter,
      dateFrom,
      dateTo,
    ]
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    if (!selectedOrder) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        detailRequestId.current += 1;
        setSelectedOrder(null);
        setDetailLoading(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedOrder]);

  const handleSearch = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setPage(1);
    setSearch(searchInput.trim());
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatusFilter("all");
    setPaymentFilter("all");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  const openOrderDetails = async (order: Order) => {
    const requestId = ++detailRequestId.current;

    setSelectedOrder(order);
    setDetailLoading(true);
    setDetailError("");

    try {
      const result =
        await apiRequest<OrderDetailsResponse>(
          `/admin/orders/${order._id}`
        );

      if (requestId === detailRequestId.current) {
        setSelectedOrder(result.order);
      }
    } catch (err) {
      if (requestId === detailRequestId.current) {
        setDetailError(
          err instanceof Error
            ? err.message
            : "Unable to load order details."
        );
      }
    } finally {
      if (requestId === detailRequestId.current) {
        setDetailLoading(false);
      }
    }
  };

  const closeOrderDetails = () => {
    detailRequestId.current += 1;
    setSelectedOrder(null);
    setDetailLoading(false);
    setDetailError("");
  };

  const currentPageTotal = Math.max(totalPages, 1);

  const firstItem =
    total === 0 ? 0 : (page - 1) * limit + 1;

  const lastItem = Math.min(page * limit, total);

  return (
    <RoleGuard requiredRole="admin">
      <main className="min-h-screen bg-[#f5f7f5] p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-[1500px]">

          <header className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-[#43836a]">
                Administration
              </p>

              <h1 className="mt-2 text-3xl font-bold text-[#103f32] sm:text-4xl">
                Manage Orders
              </h1>

              <p className="mt-2 text-sm text-gray-600 sm:text-base">
                Monitor and manage marketplace orders and payment information.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void loadOrders(true)}
              disabled={loading || refreshing}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:border-[#075e46] hover:text-[#075e46] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <svg
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M20 7v5h-5" />
                <path d="M4 17v-5h5" />
                <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" />
              </svg>

              {refreshing ? "Refreshing..." : "Refresh Data"}
            </button>
          </header>

          {error && (
            <div
              role="alert"
              className="mb-6 flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center"
            >
              <p>{error}</p>

              <button
                type="button"
                onClick={() => void loadOrders()}
                className="font-bold underline"
              >
                Try Again
              </button>
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="mb-6 flex items-center justify-between rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800"
            >
              {notice}

              <button
                type="button"
                onClick={() => setNotice("")}
                className="text-lg font-bold"
              >
                ×
              </button>
            </div>
          )}

          <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  Matching Orders
                </p>

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
                  <svg
                    className="h-6 w-6"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M4 4h16v16H4z" />
                    <path d="M8 8h8M8 12h8M8 16h5" />
                  </svg>
                </div>
              </div>

              <p className="mt-4 text-3xl font-bold text-[#103f32]">
                {loading ? "—" : total}
              </p>

              <p className="mt-2 text-xs text-gray-500">
                Orders matching current filters
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  Orders on This Page
                </p>

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-700">
                  <svg
                    className="h-6 w-6"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M3 3h18v18H3z" />
                    <path d="m7 12 3 3 7-7" />
                  </svg>
                </div>
              </div>

              <p className="mt-4 text-3xl font-bold text-[#103f32]">
                {loading ? "—" : orders.length}
              </p>

              <p className="mt-2 text-xs text-gray-500">
                Currently displayed records
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  Current Page
                </p>

                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-700">
                  <svg
                    className="h-6 w-6"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <rect x="3" y="4" width="18" height="16" rx="2" />
                    <path d="M8 8h8M8 12h8M8 16h4" />
                  </svg>
                </div>
              </div>

              <p className="mt-4 text-3xl font-bold text-[#103f32]">
                {loading ? "—" : `${page} / ${currentPageTotal}`}
              </p>

              <p className="mt-2 text-xs text-gray-500">
                Server-side pagination
              </p>
            </div>

          </section>

          <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

            <div className="border-b border-gray-200 p-5 sm:p-6">
              <div>
                <h2 className="text-xl font-bold text-[#103f32]">
                  Order Directory
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Search, filter and inspect marketplace orders.
                </p>
              </div>

              <form
                onSubmit={handleSearch}
                className="mt-5 flex flex-col gap-3 sm:flex-row"
              >
                <div className="relative flex-1">
                  <svg
                    className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m16 16 4 4" />
                  </svg>

                  <input
                    type="search"
                    value={searchInput}
                    onChange={(event) =>
                      setSearchInput(event.target.value)
                    }
                    placeholder="Search by order ID, buyer or seller..."
                    className="w-full rounded-xl border border-gray-300 bg-white py-3 pl-12 pr-4 text-sm font-medium text-gray-800 outline-none placeholder:text-gray-500 focus:border-[#075e46] focus:ring-2 focus:ring-green-100"
                  />
                </div>

                <button
                  type="submit"
                  className="rounded-xl bg-[#075e46] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#064d3a]"
                >
                  Search
                </button>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl border border-gray-300 bg-gray-50 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
                >
                  Clear
                </button>
              </form>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">

                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-600">
                    Order Status
                  </label>

                  <select
                    value={statusFilter}
                    onChange={(event) => {
                      setPage(1);
                      setStatusFilter(event.target.value);
                    }}
                    className="w-full rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm font-medium text-gray-800 outline-none focus:border-[#075e46]"
                  >
                    <option value="all">All Orders</option>

                    {ORDER_STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {formatStatus(status)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-600">
                    Payment Status
                  </label>

                  <select
                    value={paymentFilter}
                    onChange={(event) => {
                      setPage(1);
                      setPaymentFilter(event.target.value);
                    }}
                    className="w-full rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm font-medium text-gray-800 outline-none focus:border-[#075e46]"
                  >
                    <option value="all">All Payments</option>

                    {PAYMENT_STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {formatStatus(status)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-600">
                    From Date
                  </label>

                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(event) => {
                      setPage(1);
                      setDateFrom(event.target.value);
                    }}
                    className="w-full rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm font-medium text-gray-800 outline-none focus:border-[#075e46]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-600">
                    To Date
                  </label>

                  <input
                    type="date"
                    value={dateTo}
                    min={dateFrom || undefined}
                    onChange={(event) => {
                      setPage(1);
                      setDateTo(event.target.value);
                    }}
                    className="w-full rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm font-medium text-gray-800 outline-none focus:border-[#075e46]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-bold text-gray-600">
                    Records Per Page
                  </label>

                  <select
                    value={limit}
                    onChange={(event) => {
                      setPage(1);
                      setLimit(Number(event.target.value));
                    }}
                    className="w-full rounded-xl border border-gray-300 bg-white px-3 py-3 text-sm font-medium text-gray-800 outline-none focus:border-[#075e46]"
                  >
                    <option value={10}>10 Orders</option>
                    <option value={20}>20 Orders</option>
                    <option value={50}>50 Orders</option>
                    <option value={100}>100 Orders</option>
                  </select>
                </div>

              </div>
            </div>

            {loading ? (
              <div className="space-y-4 p-6">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-16 animate-pulse rounded-xl bg-gray-100"
                  />
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="px-5 py-20 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                  <svg
                    className="h-8 w-8"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  >
                    <path d="M3 3h2l2.5 12h11L21 7H6" />
                    <circle cx="9" cy="20" r="1" />
                    <circle cx="18" cy="20" r="1" />
                  </svg>
                </div>

                <h3 className="mt-5 text-lg font-bold text-gray-800">
                  No Orders Found
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  No orders match your current search or filters.
                </p>

                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 rounded-xl bg-[#075e46] px-5 py-3 text-sm font-semibold text-white hover:bg-[#064d3a]"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full min-w-[1250px] border-collapse text-left">
                    <thead className="bg-[#f8faf9]">
                      <tr className="text-xs font-bold uppercase tracking-wide text-gray-600">
                        <th className="px-5 py-5">Order</th>
                        <th className="px-5 py-5">Product</th>
                        <th className="px-5 py-5">Buyer</th>
                        <th className="px-5 py-5">Seller</th>
                        <th className="px-5 py-5">Amount</th>
                        <th className="px-5 py-5">Payment</th>
                        <th className="px-5 py-5">Order Status</th>
                        <th className="px-5 py-5">Date</th>
                        <th className="px-5 py-5">Action</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {orders.map((order) => (
                        <tr
                          key={order._id}
                          className="transition hover:bg-[#f8faf9]"
                        >
                          <td className="px-5 py-5">
                            <p className="font-bold text-[#103f32]">
                              #{order._id.slice(-8).toUpperCase()}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {order._id}
                            </p>
                          </td>

                          <td className="px-5 py-5">
                            <div className="flex items-center gap-3">
                              {getListingImage(order.listing) ? (
                                <img
                                  src={getListingImage(order.listing)}
                                  alt={order.listing?.title ?? "Product"}
                                  className="h-12 w-12 rounded-lg border border-gray-200 object-cover"
                                />
                              ) : (
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-50 text-lg font-bold text-[#075e46]">
                                  P
                                </div>
                              )}

                              <div className="max-w-[180px]">
                                <p className="truncate text-sm font-semibold text-gray-800">
                                  {order.listing?.title ?? "Listing unavailable"}
                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                  {order.listing?.condition ?? "N/A"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-5">
                            <p className="text-sm font-semibold text-gray-800">
                              {order.buyer?.name ?? "Unknown Buyer"}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {order.buyer?.email ?? "N/A"}
                            </p>
                          </td>

                          <td className="px-5 py-5">
                            <p className="text-sm font-semibold text-gray-800">
                              {order.seller?.businessName ||
                                order.seller?.name ||
                                "Unknown Seller"}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {order.seller?.email ?? "N/A"}
                            </p>
                          </td>

                          <td className="px-5 py-5">
                            <p className="whitespace-nowrap text-sm font-bold text-[#103f32]">
                              {formatPrice(
                                order.amount ?? order.totalAmount
                              )}
                            </p>
                          </td>

                          <td className="px-5 py-5">
                            <StatusBadge
                              status={order.paymentStatus}
                              type="payment"
                            />
                          </td>

                          <td className="px-5 py-5">
                            <StatusBadge status={order.status} />
                          </td>

                          <td className="px-5 py-5">
                            <p className="whitespace-nowrap text-sm text-gray-600">
                              {formatDate(order.createdAt)}
                            </p>
                          </td>

                          <td className="px-5 py-5">
                            <button
                              type="button"
                              onClick={() =>
                                void openOrderDetails(order)
                              }
                              className="rounded-lg bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                            >
                              Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="space-y-4 p-4 lg:hidden">
                  {orders.map((order) => (
                    <article
                      key={order._id}
                      className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#103f32]">
                            #{order._id.slice(-8).toUpperCase()}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {formatDate(order.createdAt)}
                          </p>
                        </div>

                        <StatusBadge status={order.status} />
                      </div>

                      <div className="mt-4 flex items-center gap-3">
                        {getListingImage(order.listing) ? (
                          <img
                            src={getListingImage(order.listing)}
                            alt={order.listing?.title ?? "Product"}
                            className="h-14 w-14 rounded-lg border border-gray-200 object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-green-50 font-bold text-[#075e46]">
                            P
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-800">
                            {order.listing?.title ?? "Listing unavailable"}
                          </p>

                          <p className="mt-1 text-sm font-bold text-[#075e46]">
                            {formatPrice(
                              order.amount ?? order.totalAmount
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-gray-100 pt-4">
                        <div>
                          <p className="text-xs text-gray-500">Buyer</p>
                          <p className="mt-1 truncate text-sm font-semibold text-gray-800">
                            {order.buyer?.name ?? "Unknown"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-500">Seller</p>
                          <p className="mt-1 truncate text-sm font-semibold text-gray-800">
                            {order.seller?.businessName ||
                              order.seller?.name ||
                              "Unknown"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-500">
                            Payment
                          </p>

                          <div className="mt-1">
                            <StatusBadge
                              status={order.paymentStatus}
                              type="payment"
                            />
                          </div>
                        </div>

                        <div className="flex items-end justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              void openOrderDetails(order)
                            }
                            className="rounded-lg bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-100"
                          >
                            View Details
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}

            {!loading && orders.length > 0 && (
              <div className="flex flex-col justify-between gap-4 border-t border-gray-200 bg-white px-5 py-5 sm:flex-row sm:items-center">

                <div className="text-sm text-gray-600">
                  Showing{" "}
                  <span className="font-bold text-gray-800">
                    {firstItem}-{lastItem}
                  </span>{" "}
                  of{" "}
                  <span className="font-bold text-gray-800">
                    {total}
                  </span>{" "}
                  orders
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1 || loading}
                    onClick={() =>
                      setPage((current) => Math.max(1, current - 1))
                    }
                    className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <span className="min-w-20 text-center text-sm font-bold text-[#103f32]">
                    {page} / {currentPageTotal}
                  </span>

                  <button
                    type="button"
                    disabled={page >= totalPages || loading}
                    onClick={() =>
                      setPage((current) => current + 1)
                    }
                    className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>

              </div>
            )}

          </section>

          <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-gray-200 pt-5 text-xs text-gray-500 sm:flex-row">
            <p>Bechedaw Administration Dashboard</p>
            <p>Order Management</p>
          </footer>

        </div>

        {selectedOrder && (
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 backdrop-blur-sm sm:p-6"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                closeOrderDetails();
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="order-details-title"
              className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
            >
              <header className="flex shrink-0 items-center justify-between border-b border-gray-200 px-5 py-5 sm:px-7">
                <div>
                  <h2
                    id="order-details-title"
                    className="text-xl font-bold text-[#103f32] sm:text-2xl"
                  >
                    Order Details
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    #{selectedOrder._id.slice(-8).toUpperCase()}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeOrderDetails}
                  aria-label="Close order details"
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-xl font-bold text-gray-600 transition hover:bg-gray-200"
                >
                  ×
                </button>
              </header>

              <div className="overflow-y-auto p-5 sm:p-7">

                {detailError && (
                  <div
                    role="alert"
                    className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                  >
                    {detailError}
                  </div>
                )}

                {detailLoading && (
                  <div className="mb-5 flex items-center gap-3 rounded-xl bg-green-50 p-4 text-sm font-medium text-[#075e46]">
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-green-200 border-t-[#075e46]" />
                    Loading complete order information...
                  </div>
                )}

                <div className="mb-6 flex flex-wrap items-center gap-3">
                  <StatusBadge status={selectedOrder.status} />

                  <StatusBadge
                    status={selectedOrder.paymentStatus}
                    type="payment"
                  />

                  <span className="text-xs text-gray-500">
                    Created: {formatDate(selectedOrder.createdAt)}
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                  <div className="rounded-xl border border-gray-200 bg-[#fafcfb] p-5">
                    <h3 className="mb-4 font-bold text-[#103f32]">
                      Buyer Information
                    </h3>

                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-100 font-bold text-[#075e46]">
                        {getInitials(selectedOrder.buyer?.name)}
                      </div>

                      <div className="min-w-0">
                        <p className="break-words font-bold text-gray-900">
                          {selectedOrder.buyer?.name ?? "Unknown Buyer"}
                        </p>

                        <p className="break-all text-xs text-gray-500">
                          {selectedOrder.buyer?.email ?? "N/A"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 space-y-4">
                      <DetailField
                        label="Phone"
                        value={selectedOrder.buyer?.phone}
                      />

                      <DetailField
                        label="Address"
                        value={selectedOrder.buyer?.address}
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-[#fafcfb] p-5">
                    <h3 className="mb-4 font-bold text-[#103f32]">
                      Seller Information
                    </h3>

                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                        {getInitials(
                          selectedOrder.seller?.businessName ||
                          selectedOrder.seller?.name
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="break-words font-bold text-gray-900">
                          {selectedOrder.seller?.businessName ||
                            selectedOrder.seller?.name ||
                            "Unknown Seller"}
                        </p>

                        <p className="break-all text-xs text-gray-500">
                          {selectedOrder.seller?.email ?? "N/A"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 space-y-4">
                      <DetailField
                        label="Phone"
                        value={selectedOrder.seller?.phone}
                      />

                      <DetailField
                        label="Address"
                        value={selectedOrder.seller?.address}
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-white p-5 md:col-span-2">
                    <h3 className="mb-4 font-bold text-[#103f32]">
                      Product Information
                    </h3>

                    <div className="flex flex-col gap-4 sm:flex-row">
                      {getListingImage(selectedOrder.listing) ? (
                        <img
                          src={getListingImage(selectedOrder.listing)}
                          alt={selectedOrder.listing?.title ?? "Product"}
                          className="h-28 w-full rounded-xl border border-gray-200 object-cover sm:w-32"
                        />
                      ) : (
                        <div className="flex h-28 w-full items-center justify-center rounded-xl bg-green-50 text-3xl font-bold text-[#075e46] sm:w-32">
                          P
                        </div>
                      )}

                      <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
                        <DetailField
                          label="Product"
                          value={selectedOrder.listing?.title}
                        />

                        <DetailField
                          label="Product Price"
                          value={formatPrice(
                            selectedOrder.listing?.price
                          )}
                        />

                        <DetailField
                          label="Condition"
                          value={selectedOrder.listing?.condition}
                        />

                        <DetailField
                          label="Location"
                          value={selectedOrder.listing?.location}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-[#fafcfb] p-5">
                    <h3 className="mb-4 font-bold text-[#103f32]">
                      Payment Information
                    </h3>

                    <div className="space-y-4">
                      <DetailField
                        label="Total Amount"
                        value={formatPrice(
                          selectedOrder.amount ??
                          selectedOrder.totalAmount
                        )}
                      />

                      <DetailField
                        label="Payment Method"
                        value={selectedOrder.paymentMethod}
                      />

                      <DetailField
                        label="Transaction ID"
                        value={selectedOrder.transactionId}
                      />

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                          Payment Status
                        </p>

                        <div className="mt-2">
                          <StatusBadge
                            status={selectedOrder.paymentStatus}
                            type="payment"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-[#fafcfb] p-5">
                    <h3 className="mb-4 font-bold text-[#103f32]">
                      Order Information
                    </h3>

                    <div className="space-y-4">
                      <DetailField
                        label="Order ID"
                        value={selectedOrder._id}
                      />

                      <DetailField
                        label="Quantity"
                        value={selectedOrder.quantity}
                      />

                      <DetailField
                        label="Created At"
                        value={formatDate(selectedOrder.createdAt)}
                      />

                      <DetailField
                        label="Last Updated"
                        value={formatDate(selectedOrder.updatedAt)}
                      />
                    </div>
                  </div>

                  <div className="rounded-xl border border-gray-200 bg-white p-5 md:col-span-2">
                    <h3 className="mb-3 font-bold text-[#103f32]">
                      Shipping Address
                    </h3>

                    <p className="break-words text-sm leading-7 text-gray-700">
                      {formatAddress(
                        selectedOrder.shippingAddress
                      )}
                    </p>
                  </div>

                  {(selectedOrder.refundStatus ||
                    selectedOrder.refundReason) && (
                    <div className="rounded-xl border border-purple-200 bg-purple-50 p-5 md:col-span-2">
                      <h3 className="font-bold text-purple-900">
                        Refund Information
                      </h3>

                      <div className="mt-4 space-y-3">
                        <DetailField
                          label="Refund Status"
                          value={selectedOrder.refundStatus}
                        />

                        <DetailField
                          label="Refund Reason"
                          value={selectedOrder.refundReason}
                        />
                      </div>
                    </div>
                  )}

                </div>
              </div>

              <footer className="flex shrink-0 justify-end border-t border-gray-200 bg-gray-50 px-5 py-4 sm:px-7">
                <button
                  type="button"
                  onClick={closeOrderDetails}
                  className="rounded-xl bg-[#075e46] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#064d3a]"
                >
                  Close Details
                </button>
              </footer>
            </section>
          </div>
        )}

      </main>
    </RoleGuard>
  );
}
