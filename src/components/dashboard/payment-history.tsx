"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent
} from "react";

import Link from "next/link";
import { apiRequest } from "@/lib/api-client";

type Role = "buyer" | "seller";

type PaymentTab = "sales" | "purchases";

type ListingImage = string | { url?: string };

type Payment = {
  _id: string;
  orderId: string;
  listingId?: string;
  transactionId: string;
  amount: number;
  currency: string;
  method: string;
  status: string;
  createdAt?: string;
  paidAt?: string;
  updatedAt?: string;
  refundedAt?: string;
  listingTitle?: string;
  orderStatus?: string;
  refundStatus?: string;

  listing?: {
    _id?: string;
    title?: string;
    images?: ListingImage[];
    condition?: string;
    location?: string;
  };

  buyer?: {
    _id?: string;
    name?: string;
    profileImage?: string;
  };

  seller?: {
    _id?: string;
    name?: string;
    businessName?: string;
    profileImage?: string;
  };
};

type Statistics = {
  totalTransactions: number;
  successfulPayments: number;
  pendingPayments: number;
  failedPayments: number;
  refundedPayments: number;
  totalPaidAmount: number;
  totalPendingAmount: number;
  totalRefundedAmount: number;
  totalSpent: number;
  totalSalesAmount: number;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

type PaymentResponse = {
  success: boolean;
  message?: string;
  statistics: Statistics;
  pagination: Pagination;
  payments: Payment[];
};

type PaymentDetailsResponse = {
  success: boolean;
  message?: string;
  payment?: Payment;
};

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#075e46] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#064936] disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#075e46] hover:text-[#075e46] disabled:cursor-not-allowed disabled:opacity-50";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#075e46] focus:ring-4 focus:ring-emerald-50";

function formatMoney(value: number, currency = "BDT") {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(Number(value) || 0);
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
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  }).format(date);
}

function formatLabel(value?: string) {
  if (!value) return "Not available";

  return value
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getTitle(payment: Payment) {
  return (
    payment.listingTitle ||
    payment.listing?.title ||
    "Marketplace Product"
  );
}

function StatusBadge({ status }: { status?: string }) {
  const colors: Record<string, string> = {
    paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    failed: "bg-rose-50 text-rose-700 ring-rose-200",
    refunded: "bg-purple-50 text-purple-700 ring-purple-200",
    confirmed: "bg-blue-50 text-blue-700 ring-blue-200",
    delivered: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    approved: "bg-blue-50 text-blue-700 ring-blue-200",
    rejected: "bg-rose-50 text-rose-700 ring-rose-200",
    completed: "bg-emerald-50 text-emerald-700 ring-emerald-200"
  };

  const color =
    colors[status?.toLowerCase() || ""] ||
    "bg-slate-100 text-slate-600 ring-slate-200";

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${color}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />

      {formatLabel(status)}
    </span>
  );
}

function ProductImage({ payment }: { payment: Payment }) {
  const [failed, setFailed] = useState("");

  const image = payment.listing?.images?.[0];

  const url =
    typeof image === "string"
      ? image
      : image?.url || "";

  return (
    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-100">
      {url && failed !== url ? (
        <img
          src={url}
          alt={getTitle(payment)}
          loading="lazy"
          onError={() => setFailed(url)}
          className="h-full w-full object-cover"
        />
      ) : (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          className="h-6 w-6 text-slate-400"
        >
          <rect x="3" y="3" width="18" height="18" rx="3" />

          <circle cx="8.5" cy="8.5" r="1.5" />

          <path d="m21 15-5-5L5 21" />
        </svg>
      )}
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-36 rounded-2xl bg-slate-200"
          />
        ))}
      </div>

      <div className="h-20 rounded-2xl bg-slate-200" />

      {Array.from({ length: 5 }).map((_, index) => (
        <div
          key={index}
          className="h-20 rounded-xl bg-slate-200"
        />
      ))}
    </div>
  );
}

function downloadReceipt(payment: Payment) {
  if (payment.status !== "paid") return;

  const receipt = [
    "========================================",
    "              BECHEDAW.COM",
    "             PAYMENT RECEIPT",
    "========================================",
    "",
    `Transaction ID: ${payment.transactionId}`,
    `Order ID: ${payment.orderId}`,
    "",
    "PRODUCT INFORMATION",
    "----------------------------------------",
    `Product: ${getTitle(payment)}`,
    `Buyer: ${payment.buyer?.name || "Not available"}`,
    `Seller: ${
      payment.seller?.businessName ||
      payment.seller?.name ||
      "Not available"
    }`,
    "",
    "PAYMENT INFORMATION",
    "----------------------------------------",
    `Amount: ${formatMoney(
      payment.amount,
      payment.currency
    )}`,
    `Method: ${formatLabel(payment.method)}`,
    `Status: ${formatLabel(payment.status)}`,
    `Payment Date: ${formatDate(payment.paidAt)}`,
    `Order Status: ${formatLabel(payment.orderStatus)}`,
    "",
    "Thank you for using Bechedaw!",
    "========================================"
  ].join("\n");

  const blob = new Blob(["\uFEFF", receipt], {
    type: "text/plain;charset=utf-8"
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  link.href = url;
  link.download = `Bechedaw-${payment.transactionId}.txt`;

  document.body.appendChild(link);

  link.click();
  link.remove();

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

function CopyTransaction({
  transactionId
}: {
  transactionId: string;
}) {
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!message) return;

    const timer = window.setTimeout(() => {
      setMessage("");
    }, 2000);

    return () => window.clearTimeout(timer);
  }, [message]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(transactionId);

      setMessage("Copied!");
    } catch {
      setMessage("Copy failed");
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={transactionId}
      aria-label={`Copy ${transactionId}`}
      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#075e46] hover:underline"
    >
      {message || transactionId}

      {!message && (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-4 w-4 shrink-0"
        >
          <rect x="8" y="8" width="13" height="13" rx="2" />

          <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
        </svg>
      )}
    </button>
  );
}

function PaymentModal({
  paymentId,
  endpoint,
  role,
  isSales,
  onClose
}: {
  paymentId: string;
  endpoint: string;
  role: Role;
  isSales: boolean;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [payment, setPayment] =
    useState<Payment | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    return () => {
      dialog?.close();
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadDetails() {
      try {
        const response =
          await apiRequest<PaymentDetailsResponse>(
            `${endpoint}/${encodeURIComponent(paymentId)}`
          );

        if (!response.success || !response.payment) {
          throw new Error(
            response.message ||
              "Unable to retrieve payment details."
          );
        }

        if (active) {
          setPayment(response.payment);
        }
      } catch (error) {
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load payment details."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDetails();

    return () => {
      active = false;
    };
  }, [paymentId, endpoint]);

  const orderUrl = payment
    ? isSales
      ? "/dashboard/seller/sales"
      : role === "seller"
        ? `/dashboard/seller/purchases/${payment.orderId}`
        : `/dashboard/user/orders/${payment.orderId}`
    : "";

  return (
    <dialog
      ref={dialogRef}
      onCancel={onClose}
      aria-labelledby="payment-dialog-title"
      className="fixed inset-0 m-auto max-h-[90vh] w-[94%] max-w-xl overflow-y-auto rounded-3xl bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-slate-950/50 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between border-b border-slate-100 p-5 sm:p-6">
        <div>
          <h2
            id="payment-dialog-title"
            className="text-xl font-bold"
          >
            Transaction Details
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Payment and order information
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close payment details"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-2xl text-slate-600 hover:bg-slate-200"
        >
          ×
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-[#075e46]" />
        </div>
      ) : error || !payment ? (
        <p className="p-6 text-center text-sm text-rose-600">
          {error || "Payment unavailable"}
        </p>
      ) : (
        <div className="space-y-6 p-5 sm:p-6">
          <div className="rounded-2xl bg-[#075e46] p-6 text-center text-white">
            <p className="text-sm text-emerald-100">
              Transaction Amount
            </p>

            <h3 className="mt-2 text-3xl font-bold">
              {formatMoney(
                payment.amount,
                payment.currency
              )}
            </h3>

            <div className="mt-4">
              <StatusBadge status={payment.status} />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ProductImage payment={payment} />

            <div className="min-w-0">
              <h3 className="break-words font-bold">
                {getTitle(payment)}
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {payment.listing?.location ||
                  "Marketplace Product"}
              </p>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl bg-slate-50 p-5">
            <div>
              <p className="mb-1 text-xs text-slate-500">
                Transaction ID
              </p>

              <div className="break-all">
                <CopyTransaction
                  transactionId={payment.transactionId}
                />
              </div>
            </div>

            {[
              {
                label: "Order ID",
                value: payment.orderId
              },
              {
                label: "Buyer",
                value: payment.buyer?.name
              },
              {
                label: "Seller",
                value:
                  payment.seller?.businessName ||
                  payment.seller?.name
              },
              {
                label: "Payment Method",
                value: formatLabel(payment.method)
              },
              {
                label: "Order Status",
                value: formatLabel(payment.orderStatus)
              },
              {
                label: "Refund Status",
                value: formatLabel(
                  payment.refundStatus || "none"
                )
              },
              {
                label: "Created On",
                value: formatDate(payment.createdAt)
              },
              {
                label: "Paid On",
                value: formatDate(payment.paidAt)
              }
            ].map((item) => (
              <div
                key={item.label}
                className="flex flex-col gap-1 sm:flex-row sm:justify-between sm:gap-4"
              >
                <span className="shrink-0 text-sm text-slate-500">
                  {item.label}
                </span>

                <span className="break-words text-sm font-semibold text-slate-800 sm:text-right">
                  {item.value || "Not available"}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            {payment.status === "paid" && (
              <button
                type="button"
                onClick={() => downloadReceipt(payment)}
                className={`${primaryButton} flex-1`}
              >
                Download Receipt
              </button>
            )}

            <Link
              href={orderUrl}
              className={`${secondaryButton} flex-1`}
            >
              {isSales ? "View My Sales" : "View Order"}
            </Link>
          </div>
        </div>
      )}
    </dialog>
  );
}

export default function PaymentHistory({
  role
}: {
  role: Role;
}) {
  const [tab, setTab] = useState<PaymentTab>(
    role === "seller" ? "sales" : "purchases"
  );

  const [data, setData] =
    useState<PaymentResponse | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [search, setSearch] = useState("");

  const [keyword, setKeyword] = useState("");

  const [status, setStatus] = useState("all");

  const [page, setPage] = useState(1);

  const [requestKey, setRequestKey] = useState(0);

  const [selectedPaymentId, setSelectedPaymentId] =
    useState<string | null>(null);

  const isSales =
    role === "seller" && tab === "sales";

  const endpoint =
    role === "buyer"
      ? "/payment-history/buyer"
      : isSales
        ? "/payment-history/seller"
        : "/payment-history/seller/purchases";

  useEffect(() => {
    let active = true;

    async function loadPayments() {
      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: "10",
          status
        });

        if (keyword.trim()) {
          params.set("search", keyword.trim());
        }

        const response =
          await apiRequest<PaymentResponse>(
            `${endpoint}?${params.toString()}`
          );

        if (
          !response.success ||
          !Array.isArray(response.payments)
        ) {
          throw new Error(
            response.message ||
              "Unable to retrieve payment history."
          );
        }

        if (active) {
          setData(response);
          setError("");
        }
      } catch (error) {
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load payment history."
          );

          setData(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadPayments();

    return () => {
      active = false;
    };
  }, [endpoint, page, status, keyword, requestKey]);

  function refreshPayments() {
    setLoading(true);
    setError("");
    setRequestKey((previous) => previous + 1);
  }

  function changeTab(value: PaymentTab) {
    if (value === tab) return;

    setLoading(true);
    setData(null);
    setTab(value);
    setPage(1);
    setSearch("");
    setKeyword("");
    setStatus("all");
    setError("");
    setSelectedPaymentId(null);
  }

  function handleSearch(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setPage(1);
    setKeyword(search.trim());
    refreshPayments();
  }

  function resetFilters() {
    setSearch("");
    setKeyword("");
    setStatus("all");
    setPage(1);
    refreshPayments();
  }

  function changePage(value: number) {
    if (value === page) return;

    setLoading(true);
    setPage(value);
  }

  const statistics = data?.statistics;

  const pagination = data?.pagination;

  const payments = data?.payments ?? [];

  const cards = [
    {
      title: isSales ? "Total Sales" : "Total Spent",

      value: formatMoney(
        isSales
          ? statistics?.totalSalesAmount ?? 0
          : statistics?.totalSpent ?? 0
      ),

      description: "Successful payment amount",

      color: "bg-[#e8fff2] text-[#075e46]",

      icon: (
        <>
          <rect x="3" y="5" width="18" height="15" rx="3" />
          <path d="M3 9V6a3 3 0 0 1 3-3h11" />
          <path d="M21 11h-6a2 2 0 0 0 0 4h6" />
        </>
      )
    },
    {
      title: "Total Transactions",

      value: statistics?.totalTransactions ?? 0,

      description: `${
        statistics?.successfulPayments ?? 0
      } successful payments`,

      color: "bg-blue-50 text-blue-600",

      icon: (
        <>
          <rect x="2" y="5" width="20" height="14" rx="3" />
          <path d="M2 10h20M6 15h4" />
        </>
      )
    },
    {
      title: "Pending Payments",

      value: statistics?.pendingPayments ?? 0,

      description: formatMoney(
        statistics?.totalPendingAmount ?? 0
      ),

      color: "bg-amber-50 text-amber-600",

      icon: (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </>
      )
    },
    {
      title: "Refunded Amount",

      value: formatMoney(
        statistics?.totalRefundedAmount ?? 0
      ),

      description: `${
        statistics?.refundedPayments ?? 0
      } refunded payments`,

      color: "bg-purple-50 text-purple-600",

      icon: (
        <>
          <path d="M3 12a9 9 0 1 0 3-6.7" />
          <path d="M3 3v6h6" />
        </>
      )
    }
  ];

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#075e46]">
            {role === "seller"
              ? "Seller Dashboard"
              : "Buyer Dashboard"}
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Payment History
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {isSales
              ? "Track payments received for your product sales."
              : "Track your payments, transactions and refunds."}
          </p>
        </div>

        <button
          type="button"
          onClick={refreshPayments}
          disabled={loading}
          className={`${secondaryButton} w-fit`}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`h-4 w-4 ${
              loading ? "animate-spin" : ""
            }`}
          >
            <path d="M3 12a9 9 0 0 1 15.4-6.4L21 8" />
            <path d="M21 3v5h-5" />
            <path d="M21 12a9 9 0 0 1-15.4 6.4L3 16" />
            <path d="M3 21v-5h5" />
          </svg>

          Refresh
        </button>
      </div>

      {role === "seller" && (
        <div className="grid w-full max-w-md grid-cols-2 gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
          {(["sales", "purchases"] as const).map(
            (item) => (
              <button
                key={item}
                type="button"
                onClick={() => changeTab(item)}
                aria-pressed={tab === item}
                className={`rounded-xl px-3 py-3 text-sm font-semibold transition ${
                  tab === item
                    ? "bg-[#075e46] text-white shadow-sm"
                    : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                {item === "sales"
                  ? "Sales Payments"
                  : "Purchase Payments"}
              </button>
            )
          )}
        </div>
      )}

      {loading ? (
        <LoadingSkeleton />
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center"
        >
          <p className="font-semibold text-rose-700">
            {error}
          </p>

          <button
            type="button"
            onClick={refreshPayments}
            className={`${secondaryButton} mt-5`}
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => (
              <div
                key={card.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-200 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-slate-500">
                    {card.title}
                  </p>

                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.color}`}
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
                      {card.icon}
                    </svg>
                  </div>
                </div>

                <h2 className="mt-4 break-words text-2xl font-bold text-slate-900">
                  {card.value}
                </h2>

                <p className="mt-2 text-xs text-slate-500">
                  {card.description}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-sm shadow-sm">
            <span className="font-semibold text-slate-700">
              Payment Overview
            </span>

            <span className="text-emerald-700">
              ● Paid: {statistics?.successfulPayments ?? 0}
            </span>

            <span className="text-amber-600">
              ● Pending: {statistics?.pendingPayments ?? 0}
            </span>

            <span className="text-rose-600">
              ● Failed: {statistics?.failedPayments ?? 0}
            </span>

            <span className="text-purple-600">
              ● Refunded: {statistics?.refundedPayments ?? 0}
            </span>
          </div>

          <form
            onSubmit={handleSearch}
            className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:grid-cols-2 xl:grid-cols-[1fr_180px_auto_auto]"
          >
            <input
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              maxLength={100}
              aria-label="Search transactions"
              placeholder="Search transaction ID or order ID..."
              className={inputClass}
            />

            <select
              aria-label="Payment status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
                setLoading(true);
              }}
              className={inputClass}
            >
              <option value="all">All Payments</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>

            <button
              type="submit"
              className={primaryButton}
            >
              Search
            </button>

            <button
              type="button"
              onClick={resetFilters}
              className={secondaryButton}
            >
              Reset
            </button>
          </form>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Transaction History
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {pagination?.total ?? 0} transactions found
                </p>
              </div>

              <span className="rounded-full bg-[#e8fff2] px-4 py-2 text-xs font-semibold text-[#075e46]">
                Newest First
              </span>
            </div>

            {payments.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#e8fff2] text-[#075e46]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="h-10 w-10"
                  >
                    <rect x="2" y="5" width="20" height="14" rx="3" />

                    <path d="M2 10h20M6 15h4" />
                  </svg>
                </div>

                <h3 className="mt-5 text-xl font-bold text-slate-900">
                  No transactions found
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {keyword || status !== "all"
                    ? "Try changing your search or filter."
                    : "Your payment transactions will appear here."}
                </p>

                {(keyword || status !== "all") && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className={`${primaryButton} mt-5`}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            ) : (
              <>
               <div className="hidden w-full min-w-0 max-w-full overflow-x-auto overscroll-x-contain lg:block">
                  <table className="w-full min-w-[900px] text-left">
                    <thead className="bg-slate-50">
                      <tr className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        <th className="px-5 py-4">
                          Product
                        </th>

                        <th className="px-5 py-4">
                          Transaction
                        </th>

                        <th className="px-5 py-4">
                          Amount
                        </th>

                        <th className="px-5 py-4">
                          Method
                        </th>

                        <th className="px-5 py-4">
                          Status
                        </th>

                        <th className="px-5 py-4">
                          Action
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {payments.map((payment) => (
                        <tr
                          key={payment._id}
                          className="transition hover:bg-emerald-50/30"
                        >
                          <td className="px-5 py-5">
                            <div className="flex items-center gap-3">
                              <ProductImage payment={payment} />

                              <div className="max-w-48">
                                <h3 className="line-clamp-2 text-sm font-semibold text-slate-900">
                                  {getTitle(payment)}
                                </h3>

                                <p className="mt-1 text-xs text-slate-500">
                                  {isSales
                                    ? payment.buyer?.name ||
                                      "Buyer"
                                    : payment.seller?.businessName ||
                                      payment.seller?.name ||
                                      "Seller"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-5">
                            <CopyTransaction
                              transactionId={
                                payment.transactionId
                              }
                            />

                            <p className="mt-2 whitespace-nowrap text-xs text-slate-500">
                              {formatDate(
                                payment.paidAt ||
                                  payment.createdAt
                              )}
                            </p>
                          </td>

                          <td className="whitespace-nowrap px-5 py-5 text-sm font-bold text-[#075e46]">
                            {formatMoney(
                              payment.amount,
                              payment.currency
                            )}
                          </td>

                          <td className="px-5 py-5">
                            <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-600">
                              {formatLabel(payment.method)}
                            </span>
                          </td>

                          <td className="px-5 py-5">
                            <StatusBadge status={payment.status} />
                          </td>

                          <td className="px-5 py-5">
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedPaymentId(
                                  payment._id
                                )
                              }
                              className="rounded-xl border border-emerald-200 px-4 py-2 text-xs font-semibold text-[#075e46] transition hover:bg-[#075e46] hover:text-white"
                            >
                              Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="divide-y divide-slate-100 lg:hidden">
                  {payments.map((payment) => (
                    <article
                      key={payment._id}
                      className="space-y-4 p-5"
                    >
                      <div className="flex items-center gap-3">
                        <ProductImage payment={payment} />

                        <div className="min-w-0 flex-1">
                          <h3 className="line-clamp-2 text-sm font-bold text-slate-900">
                            {getTitle(payment)}
                          </h3>

                          <p className="mt-1 text-xs text-slate-500">
                            {isSales
                              ? payment.buyer?.name || "Buyer"
                              : payment.seller?.businessName ||
                                payment.seller?.name ||
                                "Seller"}
                          </p>
                        </div>
                      </div>

                      <div className="break-all">
                        <CopyTransaction
                          transactionId={payment.transactionId}
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-lg font-bold text-[#075e46]">
                          {formatMoney(
                            payment.amount,
                            payment.currency
                          )}
                        </p>

                        <StatusBadge status={payment.status} />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <span className="text-xs text-slate-500">
                          {formatDate(
                            payment.paidAt ||
                              payment.createdAt
                          )}
                        </span>

                        <span className="text-xs font-bold text-indigo-600">
                          {formatLabel(payment.method)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setSelectedPaymentId(payment._id)
                        }
                        className={`${secondaryButton} w-full`}
                      >
                        View Transaction Details
                      </button>
                    </article>
                  ))}
                </div>
              </>
            )}

            {pagination && pagination.totalPages > 1 && (
              <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 p-5 sm:flex-row">
                <p className="text-sm text-slate-500">
                  Showing{" "}
                  {(pagination.page - 1) *
                    pagination.limit +
                    1}
                  –
                  {Math.min(
                    pagination.page * pagination.limit,
                    pagination.total
                  )}{" "}
                  of {pagination.total}
                </p>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => changePage(page - 1)}
                    className={secondaryButton}
                  >
                    Previous
                  </button>

                  <span className="whitespace-nowrap text-sm font-semibold text-slate-700">
                    {page} / {pagination.totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => changePage(page + 1)}
                    className={secondaryButton}
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </section>
        </>
      )}

      {selectedPaymentId && (
        <PaymentModal
          key={selectedPaymentId}
          paymentId={selectedPaymentId}
          endpoint={endpoint}
          role={role}
          isSales={isSales}
          onClose={() => setSelectedPaymentId(null)}
        />
      )}
    </div>
  );
}