
"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent
} from "react";

import { RoleGuard } from "@/components/auth/role-guard";
import { apiRequest } from "@/lib/api-client";

type Person = {
  name?: string;
  email?: string;
  phone?: string;
  businessName?: string;
  profileImage?: string;
};

type Listing = {
  title?: string;
  images?: string[];
  price?: number | string;
  location?: string;
  condition?: string;
  status?: string;
};

type Transaction = {
  id: string;
  orderReference: string;
  amount: number | string | null;
  currency?: string | null;
  paymentStatus: string;
  paymentMethod?: string | null;
  paymentReference?: string | null;
  refundStatus?: string | null;
  refundReason?: string | null;
  refundRequestedAt?: string | null;
  refundReviewedAt?: string | null;
  refundAdminNote?: string | null;
  buyer?: Person | null;
  seller?: Person | null;
  listing?: Listing | null;
  createdAt?: string | null;
  updatedAt?: string | null;
};

type TransactionStats = {
  totalOrders: number;
  paidOrders: number;
  unpaidOrders: number;
  failedOrders: number;
  refundedOrders: number;
  pendingRefundRequests: number;
  approvedRefundRequests: number;
};

type StatsResponse = {
  success: boolean;
  statistics: TransactionStats;
};

type TransactionsResponse = {
  success: boolean;
  count: number;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  transactions: Transaction[];
};

type TransactionDetailsResponse = {
  success: boolean;
  transaction: Transaction;
};

type IconName =
  | "receipt"
  | "check"
  | "clock"
  | "alert"
  | "wallet"
  | "refresh"
  | "search"
  | "eye"
  | "close"
  | "left"
  | "right"
  | "calendar"
  | "user"
  | "store";

type StatTone =
  | "blue"
  | "green"
  | "amber"
  | "red"
  | "purple"
  | "slate";

const TRANSACTIONS_API = "/admin/transactions";

const PAGE_LIMIT = 10;

const FIELD_CLASS =
  "h-12 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-500 focus:border-[#075e46] focus:ring-2 focus:ring-emerald-100";

const PAYMENT_STATUS_OPTIONS = [
  { value: "all", label: "All Payments" },
  { value: "paid", label: "Paid" },
  { value: "unpaid", label: "Unpaid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" }
];

const REFUND_STATUS_OPTIONS = [
  { value: "all", label: "All Refunds" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" }
];

function Icon({
  name,
  className = "h-5 w-5"
}: {
  name: IconName;
  className?: string;
}) {
  const common = {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const
  };

  switch (name) {
    case "receipt":
      return (
        <svg {...common}>
          <path d="M4 3h16v18l-4-2-4 2-4-2-4 2V3Z" />
          <path d="M8 8h8M8 12h8M8 16h4" />
        </svg>
      );

    case "check":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12 3 3 5-6" />
        </svg>
      );

    case "clock":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );

    case "alert":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v5M12 16h.01" />
        </svg>
      );

    case "wallet":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 9h18M16 14h.01" />
        </svg>
      );

    case "refresh":
      return (
        <svg {...common}>
          <path d="M20 7v5h-5M4 17v-5h5" />
          <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" />
        </svg>
      );

    case "search":
      return (
        <svg {...common}>
          <circle cx="10.8" cy="10.8" r="7" />
          <path d="m16 16 4.5 4.5" />
        </svg>
      );

    case "eye":
      return (
        <svg {...common}>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );

    case "close":
      return (
        <svg {...common}>
          <path d="m18 6-12 12M6 6l12 12" />
        </svg>
      );

    case "left":
      return (
        <svg {...common}>
          <path d="m15 18-6-6 6-6" />
        </svg>
      );

    case "right":
      return (
        <svg {...common}>
          <path d="m9 18 6-6-6-6" />
        </svg>
      );

    case "calendar":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      );

    case "user":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
        </svg>
      );

    case "store":
      return (
        <svg {...common}>
          <path d="M3 9l2-6h14l2 6M3 9h18M5 9v12h14V9M9 21v-7h6v7" />
        </svg>
      );

    default:
      return null;
  }
}

function formatAmount(
  amount?: number | string | null,
  currency?: string | null
): string {
  if (
    amount === null ||
    amount === undefined ||
    String(amount).trim() === ""
  ) {
    return "Not recorded";
  }

  const numericAmount = Number(amount);

  if (!Number.isFinite(numericAmount)) {
    return "Not recorded";
  }

  const formatted = new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2
  }).format(numericAmount);

  return currency
    ? `${currency.toUpperCase()} ${formatted}`
    : formatted;
}

function formatDate(value?: string | null): string {
  if (!value) {
    return "Not recorded";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not recorded";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short"
  }).format(date);
}

function formatStatus(value?: string | null): string {
  if (!value) {
    return "Unknown";
  }

  if (value === "none") {
    return "No Request";
  }

  return value
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function shortenId(value?: string | null): string {
  if (!value) {
    return "Not recorded";
  }

  if (value.length <= 16) {
    return value;
  }

  return `${value.slice(0, 8)}...${value.slice(-5)}`;
}

function getInitials(name?: string): string {
  return (
    name
      ?.trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0))
      .join("")
      .toUpperCase() || "?"
  );
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function StatusBadge({
  status,
  type = "payment"
}: {
  status?: string | null;
  type?: "payment" | "refund";
}) {
  const normalized = (
    status || (type === "refund" ? "none" : "unknown")
  ).toLowerCase();

  const paymentStyles: Record<string, string> = {
    paid: "bg-emerald-100 text-emerald-800",
    unpaid: "bg-amber-100 text-amber-800",
    failed: "bg-red-100 text-red-800",
    refunded: "bg-purple-100 text-purple-800"
  };

  const refundStyles: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800",
    approved: "bg-blue-100 text-blue-800",
    rejected: "bg-red-100 text-red-800",
    completed: "bg-emerald-100 text-emerald-800",
    none: "bg-slate-100 text-slate-700"
  };

  const styles =
    type === "payment"
      ? paymentStyles
      : refundStyles;

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${
        styles[normalized] ||
        "bg-slate-100 text-slate-700"
      }`}
    >
      {formatStatus(normalized)}
    </span>
  );
}

function StatCard({
  title,
  value,
  description,
  icon,
  tone
}: {
  title: string;
  value?: number;
  description: string;
  icon: IconName;
  tone: StatTone;
}) {
  const toneStyles: Record<StatTone, string> = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
    purple: "bg-purple-50 text-purple-600",
    slate: "bg-slate-100 text-slate-600"
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">

      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-600">
            {title}
          </p>

          <h3 className="mt-3 text-3xl font-bold text-[#103f32]">
            {value === undefined
              ? "—"
              : value.toLocaleString("en-US")}
          </h3>
        </div>

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${toneStyles[tone]}`}
        >
          <Icon name={icon} className="h-6 w-6" />
        </div>
      </div>

      <p className="mt-3 text-xs leading-5 text-slate-500">
        {description}
      </p>

    </div>
  );
}

function DetailField({
  label,
  value
}: {
  label: string;
  value?: string | number | null;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4">

      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>

      <p className="mt-2 whitespace-pre-wrap break-words text-sm font-semibold text-slate-800">
        {value === null ||
        value === undefined ||
        value === ""
          ? "Not recorded"
          : value}
      </p>

    </div>
  );
}

function PersonPanel({
  title,
  person,
  fallback
}: {
  title: string;
  person?: Person | null;
  fallback: string;
}) {
  const name =
    person?.businessName ||
    person?.name ||
    person?.email ||
    fallback;

  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

      <p className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-500">
        {title}
      </p>

      <div className="flex items-start gap-3">

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-bold text-[#075e46]">
          {getInitials(name)}
        </div>

        <div className="min-w-0">
          <p className="break-words font-semibold text-slate-900">
            {name}
          </p>

          <p className="mt-1 break-all text-sm text-slate-600">
            {person?.email || "Email not recorded"}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            {person?.phone || "Phone not recorded"}
          </p>
        </div>

      </div>

    </div>
  );
}

function AdminTransactionsContent() {
  const [stats, setStats] =
    useState<TransactionStats | null>(null);

  const [transactions, setTransactions] =
    useState<Transaction[]>([]);

  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);

  const [error, setError] = useState("");
  const [statsError, setStatsError] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [paymentStatus, setPaymentStatus] =
    useState("all");

  const [refundStatus, setRefundStatus] =
    useState("all");

  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [refreshKey, setRefreshKey] = useState(0);

  const [selectedTransaction, setSelectedTransaction] =
    useState<Transaction | null>(null);

  const [detailLoading, setDetailLoading] =
    useState(false);

  const [detailError, setDetailError] =
    useState("");

  const dialogRef =
    useRef<HTMLDialogElement | null>(null);

  const selectedId = selectedTransaction?.id;

  useEffect(() => {
    let active = true;

    const controller = new AbortController();

    const fetchStats = async () => {
      if (!active) return;

      setStatsLoading(true);
      setStatsError("");

      try {
        const response =
          await apiRequest<StatsResponse>(
            `${TRANSACTIONS_API}/stats`,
            {
              signal: controller.signal
            }
          );

        if (
          !response.success ||
          !response.statistics
        ) {
          throw new Error(
            "Unable to retrieve transaction statistics"
          );
        }

        if (active) {
          setStats(response.statistics);
        }
      } catch (error) {
        if (active) {
          setStats(null);
          setStatsError(getErrorMessage(error));
        }
      } finally {
        if (active) {
          setStatsLoading(false);
        }
      }
    };

    void Promise.resolve().then(fetchStats);

    return () => {
      active = false;
      controller.abort();
    };
  }, [refreshKey]);

  useEffect(() => {
    let active = true;

    const controller = new AbortController();

    const fetchTransactions = async () => {
      if (!active) return;

      setLoading(true);
      setError("");

      if (
        dateFrom &&
        dateTo &&
        dateFrom > dateTo
      ) {
        setError(
          "Start date cannot be after end date."
        );

        setTransactions([]);
        setTotal(0);
        setTotalPages(1);
        setLoading(false);

        return;
      }

      try {
        const params = new URLSearchParams();

        params.set("page", String(page));
        params.set("limit", String(PAGE_LIMIT));

        if (search) {
          params.set("search", search);
        }

        if (paymentStatus !== "all") {
          params.set(
            "paymentStatus",
            paymentStatus
          );
        }

        if (refundStatus !== "all") {
          params.set(
            "refundStatus",
            refundStatus
          );
        }

        if (dateFrom) {
          params.set("dateFrom", dateFrom);
        }

        if (dateTo) {
          params.set("dateTo", dateTo);
        }

        const response =
          await apiRequest<TransactionsResponse>(
            `${TRANSACTIONS_API}?${params.toString()}`,
            {
              signal: controller.signal
            }
          );

        if (!response.success) {
          throw new Error(
            "Unable to retrieve transaction records"
          );
        }

        if (!active) return;

        const nextTotalPages = Math.max(
          response.totalPages ?? 1,
          1
        );

        if (page > nextTotalPages) {
          setPage(nextTotalPages);
          return;
        }

        setTransactions(
          Array.isArray(response.transactions)
            ? response.transactions
            : []
        );

        setTotal(response.total ?? 0);
        setTotalPages(nextTotalPages);

      } catch (error) {
        if (!active) return;

        setTransactions([]);
        setTotal(0);
        setTotalPages(1);
        setError(getErrorMessage(error));

      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void Promise.resolve().then(fetchTransactions);

    return () => {
      active = false;
      controller.abort();
    };

  }, [
    page,
    search,
    paymentStatus,
    refundStatus,
    dateFrom,
    dateTo,
    refreshKey
  ]);

  useEffect(() => {
    if (!selectedId) {
      return;
    }

    const dialog = dialogRef.current;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow =
        previousOverflow;
    };
  }, [selectedId]);

  useEffect(() => {
    if (!selectedId) {
      return;
    }

    let active = true;

    const controller = new AbortController();

    const fetchDetails = async () => {
      try {
        const response =
          await apiRequest<TransactionDetailsResponse>(
            `${TRANSACTIONS_API}/${encodeURIComponent(selectedId)}`,
            {
              signal: controller.signal
            }
          );

        if (
          !response.success ||
          !response.transaction
        ) {
          throw new Error(
            "Unable to retrieve payment record details"
          );
        }

        if (active) {
          setSelectedTransaction(
            response.transaction
          );
        }

      } catch (error) {
        if (active) {
          setDetailError(
            getErrorMessage(error)
          );
        }

      } finally {
        if (active) {
          setDetailLoading(false);
        }
      }
    };

    void fetchDetails();

    return () => {
      active = false;
      controller.abort();
    };

  }, [selectedId]);

  const handleSearch = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleRefresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const handleClearFilters = () => {
    setSearchInput("");
    setSearch("");
    setPaymentStatus("all");
    setRefundStatus("all");
    setDateFrom("");
    setDateTo("");
    setPage(1);
  };

  const handleOpenDetails = (
    transaction: Transaction
  ) => {
    setDetailError("");
    setDetailLoading(true);
    setSelectedTransaction(transaction);
  };

  const handleCloseDetails = () => {
    dialogRef.current?.close();

    setSelectedTransaction(null);
    setDetailError("");
    setDetailLoading(false);
  };

  const firstRecord =
    total === 0
      ? 0
      : (page - 1) * PAGE_LIMIT + 1;

  const lastRecord = Math.min(
    page * PAGE_LIMIT,
    total
  );

  return (
    <main className="min-h-full w-full min-w-0 bg-[#f5f7f5] px-4 py-6 text-slate-900 sm:px-6 lg:px-8">

      <div className="mx-auto w-full max-w-[1500px] space-y-7">

        <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#43836a]">
              Administration
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#103f32] sm:text-4xl">
              Transaction Management
            </h1>

            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Monitor payment records, payment statuses
              and refund requests.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading || statsLoading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-[#075e46] hover:text-[#075e46] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Icon
              name="refresh"
              className={`h-4 w-4 ${
                loading || statsLoading
                  ? "animate-spin"
                  : ""
              }`}
            />

            {loading || statsLoading
              ? "Loading Data..."
              : "Refresh Data"}
          </button>

        </header>

        <section>

          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-xl font-bold text-[#103f32]">
                Payment Overview
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Marketplace order and payment statistics.
              </p>
            </div>

            {!statsLoading &&
              !statsError &&
              stats && (
                <span className="rounded-full bg-emerald-50 px-4 py-2 text-xs font-bold text-[#075e46]">
                  Live API Data
                </span>
              )}

          </div>

          {statsError && (
            <div
              role="alert"
              className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"
            >
              <span>
                Statistics unavailable: {statsError}
              </span>

              <button
                type="button"
                onClick={handleRefresh}
                className="shrink-0 font-bold underline"
              >
                Retry
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

            <StatCard
              title="Total Order Records"
              value={stats?.totalOrders}
              description="All existing marketplace orders"
              icon="receipt"
              tone="blue"
            />

            <StatCard
              title="Paid Orders"
              value={stats?.paidOrders}
              description="Orders with paid payment status"
              icon="check"
              tone="green"
            />

            <StatCard
              title="Unpaid Orders"
              value={stats?.unpaidOrders}
              description="Orders awaiting payment"
              icon="clock"
              tone="amber"
            />

            <StatCard
              title="Failed Payments"
              value={stats?.failedOrders}
              description="Orders with failed payment status"
              icon="alert"
              tone="red"
            />

            <StatCard
              title="Refunded Orders"
              value={stats?.refundedOrders}
              description="Orders marked as refunded"
              icon="wallet"
              tone="purple"
            />

            <StatCard
              title="Pending Refund Requests"
              value={stats?.pendingRefundRequests}
              description="Requests awaiting administrator review"
              icon="clock"
              tone="slate"
            />

          </div>

          <div className="mt-4 flex flex-col gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 sm:flex-row sm:items-center sm:justify-between">

            <div className="flex items-start gap-3">

              <div className="rounded-lg bg-white p-2 text-blue-700">
                <Icon name="check" />
              </div>

              <div>
                <p className="text-sm font-bold text-blue-900">
                  Approved Refund Requests
                </p>

                <p className="mt-1 text-xs leading-5 text-blue-800">
                  Approved requests are not necessarily completed
                  payment refunds.
                </p>
              </div>

            </div>

            <p className="text-2xl font-bold text-blue-900">
              {stats?.approvedRefundRequests ?? "—"}
            </p>

          </div>

        </section>

        <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-5 sm:p-6">

            <h2 className="text-xl font-bold text-[#103f32]">
              Transaction Directory
            </h2>

            <p className="mt-1 text-sm text-slate-600">
              Search and review marketplace payment records.
            </p>

            <form
              onSubmit={handleSearch}
              className="mt-5 flex flex-col gap-3 sm:flex-row"
            >

              <div className="relative min-w-0 flex-1">

                <div className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-500">
                  <Icon name="search" />
                </div>

                <input
                  type="search"
                  aria-label="Search transactions"
                  value={searchInput}
                  onChange={(event) =>
                    setSearchInput(event.target.value)
                  }
                  placeholder="Search full order ID, buyer, seller or listing..."
                  className={`${FIELD_CLASS} pl-12`}
                />

              </div>

              <button
                type="submit"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#075e46] px-6 text-sm font-bold text-white transition hover:bg-[#064d3a]"
              >
                <Icon name="search" className="h-4 w-4" />
                Search
              </button>

              <button
                type="button"
                onClick={handleClearFilters}
                className="h-12 rounded-xl border border-slate-300 bg-slate-50 px-6 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
              >
                Clear Filters
              </button>

            </form>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

              <div>
                <label
                  htmlFor="payment-status"
                  className="mb-2 block text-xs font-bold text-slate-700"
                >
                  Payment Status
                </label>

                <select
                  id="payment-status"
                  value={paymentStatus}
                  onChange={(event) => {
                    setPage(1);
                    setPaymentStatus(event.target.value);
                  }}
                  className={FIELD_CLASS}
                >
                  {PAYMENT_STATUS_OPTIONS.map(
                    (option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label
                  htmlFor="refund-status"
                  className="mb-2 block text-xs font-bold text-slate-700"
                >
                  Refund Status
                </label>

                <select
                  id="refund-status"
                  value={refundStatus}
                  onChange={(event) => {
                    setPage(1);
                    setRefundStatus(event.target.value);
                  }}
                  className={FIELD_CLASS}
                >
                  {REFUND_STATUS_OPTIONS.map(
                    (option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label
                  htmlFor="date-from"
                  className="mb-2 block text-xs font-bold text-slate-700"
                >
                  From Date (UTC)
                </label>

                <input
                  id="date-from"
                  type="date"
                  value={dateFrom}
                  max={dateTo || undefined}
                  onChange={(event) => {
                    setPage(1);
                    setDateFrom(event.target.value);
                  }}
                  className={FIELD_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="date-to"
                  className="mb-2 block text-xs font-bold text-slate-700"
                >
                  To Date (UTC)
                </label>

                <input
                  id="date-to"
                  type="date"
                  value={dateTo}
                  min={dateFrom || undefined}
                  onChange={(event) => {
                    setPage(1);
                    setDateTo(event.target.value);
                  }}
                  className={FIELD_CLASS}
                />
              </div>

            </div>

          </div>

          <div className="flex flex-col justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center">

            <div>
              <p className="text-sm font-bold text-slate-800">
                All Payment Records
              </p>

              <p className="mt-1 text-xs text-slate-600">
                {loading
                  ? "Loading records..."
                  : error
                    ? "Records unavailable"
                    : `${total} matching records`}
              </p>
            </div>

            {!loading && !error && (
              <p className="text-xs font-medium text-slate-600">
                Showing {firstRecord}–{lastRecord} of {total}
              </p>
            )}

          </div>

          {loading ? (

            <div
              role="status"
              className="flex min-h-72 flex-col items-center justify-center gap-4 px-5"
            >

              <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-[#075e46]" />

              <p className="text-sm font-medium text-slate-600">
                Loading payment records...
              </p>

            </div>

          ) : error ? (

            <div className="p-5 sm:p-8">

              <div
                role="alert"
                className="flex flex-col items-center rounded-xl border border-red-200 bg-red-50 p-8 text-center"
              >

                <div className="rounded-full bg-red-100 p-4 text-red-700">
                  <Icon
                    name="alert"
                    className="h-8 w-8"
                  />
                </div>

                <h3 className="mt-4 text-lg font-bold text-red-800">
                  Unable to Load Transactions
                </h3>

                <p className="mt-2 text-sm text-red-700">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={handleRefresh}
                  className="mt-5 rounded-xl bg-[#075e46] px-6 py-3 text-sm font-bold text-white hover:bg-[#064d3a]"
                >
                  Try Again
                </button>

              </div>

            </div>

          ) : transactions.length === 0 ? (

            <div className="flex min-h-80 flex-col items-center justify-center px-5 py-12 text-center">

              <div className="rounded-2xl bg-emerald-50 p-5 text-[#075e46]">
                <Icon
                  name="receipt"
                  className="h-10 w-10"
                />
              </div>

              <h3 className="mt-5 text-xl font-bold text-slate-800">
                No Payment Records Found
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
                No payment records match your current
                filters. Marketplace payment records
                will appear here when orders are available.
              </p>

              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-5 rounded-xl bg-[#075e46] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#064d3a]"
              >
                Clear All Filters
              </button>

            </div>

          ) : (

            <>

              <div className="hidden w-full overflow-x-auto lg:block">

                <table className="w-full min-w-[1120px] border-collapse text-left">

                  <thead className="bg-slate-50">

                    <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wide text-slate-600">

                      <th className="px-5 py-4">
                        Payment Reference
                      </th>

                      <th className="px-5 py-4">
                        Customer
                      </th>

                      <th className="px-5 py-4">
                        Seller
                      </th>

                      <th className="px-5 py-4">
                        Amount
                      </th>

                      <th className="px-5 py-4">
                        Payment Status
                      </th>

                      <th className="px-5 py-4">
                        Refund Status
                      </th>

                      <th className="px-5 py-4">
                        Order Date
                      </th>

                      <th className="px-5 py-4">
                        Actions
                      </th>

                    </tr>

                  </thead>

                  <tbody className="divide-y divide-slate-100">

                    {transactions.map((transaction) => (

                      <tr
                        key={transaction.id}
                        className="transition hover:bg-emerald-50/30"
                      >

                        <td className="px-5 py-5">

                          <p
                            title={
                              transaction.paymentReference ||
                              "Not recorded"
                            }
                            className="text-sm font-bold text-[#103f32]"
                          >
                            {shortenId(
                              transaction.paymentReference
                            )}
                          </p>

                          <p
                            title={transaction.orderReference}
                            className="mt-1 text-xs text-slate-500"
                          >
                            Order: {shortenId(
                              transaction.orderReference
                            )}
                          </p>

                        </td>

                        <td className="px-5 py-5">

                          <p className="text-sm font-semibold text-slate-800">
                            {transaction.buyer?.name ||
                              "Unknown Buyer"}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {transaction.buyer?.email ||
                              "Email not recorded"}
                          </p>

                        </td>

                        <td className="px-5 py-5">

                          <p className="text-sm font-semibold text-slate-800">
                            {transaction.seller?.businessName ||
                              transaction.seller?.name ||
                              "Unknown Seller"}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {transaction.seller?.email ||
                              "Email not recorded"}
                          </p>

                        </td>

                        <td className="px-5 py-5">

                          <p className="whitespace-nowrap text-sm font-bold text-[#103f32]">
                            {formatAmount(
                              transaction.amount,
                              transaction.currency
                            )}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {transaction.paymentMethod ||
                              "Method not recorded"}
                          </p>

                        </td>

                        <td className="px-5 py-5">

                          <StatusBadge
                            status={transaction.paymentStatus}
                          />

                        </td>

                        <td className="px-5 py-5">

                          <StatusBadge
                            status={transaction.refundStatus}
                            type="refund"
                          />

                        </td>

                        <td className="whitespace-nowrap px-5 py-5 text-sm text-slate-600">

                          {formatDate(
                            transaction.createdAt
                          )}

                        </td>

                        <td className="px-5 py-5">

                          <button
                            type="button"
                            onClick={() =>
                              handleOpenDetails(transaction)
                            }
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-700 transition hover:bg-blue-100"
                          >

                            <Icon
                              name="eye"
                              className="h-4 w-4"
                            />

                            Details

                          </button>

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

              <div className="space-y-4 p-4 lg:hidden">

                {transactions.map((transaction) => (

                  <article
                    key={transaction.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                  >

                    <div className="flex items-start justify-between gap-3">

                      <div className="min-w-0">

                        <p className="text-xs font-medium text-slate-500">
                          Order Reference
                        </p>

                        <p className="mt-1 break-all text-sm font-bold text-[#103f32]">
                          {shortenId(
                            transaction.orderReference
                          )}
                        </p>

                      </div>

                      <StatusBadge
                        status={transaction.paymentStatus}
                      />

                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">

                      <div className="min-w-0">

                        <p className="text-xs text-slate-500">
                          Buyer
                        </p>

                        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                          {transaction.buyer?.name ||
                            "Unknown Buyer"}
                        </p>

                      </div>

                      <div className="min-w-0">

                        <p className="text-xs text-slate-500">
                          Seller
                        </p>

                        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                          {transaction.seller?.businessName ||
                            transaction.seller?.name ||
                            "Unknown Seller"}
                        </p>

                      </div>

                      <div>

                        <p className="text-xs text-slate-500">
                          Amount
                        </p>

                        <p className="mt-1 font-bold text-[#075e46]">
                          {formatAmount(
                            transaction.amount,
                            transaction.currency
                          )}
                        </p>

                      </div>

                      <div>

                        <p className="mb-1 text-xs text-slate-500">
                          Refund Status
                        </p>

                        <StatusBadge
                          status={transaction.refundStatus}
                          type="refund"
                        />

                      </div>

                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">

                      <p className="text-xs text-slate-600">
                        {formatDate(
                          transaction.createdAt
                        )}
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          handleOpenDetails(transaction)
                        }
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2.5 text-sm font-bold text-blue-700 hover:bg-blue-100"
                      >

                        <Icon
                          name="eye"
                          className="h-4 w-4"
                        />

                        Details

                      </button>

                    </div>

                  </article>

                ))}

              </div>

            </>

          )}

          {!loading &&
            !error &&
            total > 0 && (

              <div className="flex flex-col justify-between gap-4 border-t border-slate-200 px-5 py-5 sm:flex-row sm:items-center">

                <p className="text-sm text-slate-600">

                  Showing{" "}

                  <strong className="text-slate-800">
                    {firstRecord}–{lastRecord}
                  </strong>

                  {" "}of{" "}

                  <strong className="text-slate-800">
                    {total}
                  </strong>

                  {" "}records

                </p>

                <div className="flex flex-wrap items-center justify-between gap-3">

                  <button
                    type="button"
                    disabled={page <= 1 || loading}
                    onClick={() =>
                      setPage((previous) =>
                        Math.max(previous - 1, 1)
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >

                    <Icon
                      name="left"
                      className="h-4 w-4"
                    />

                    Previous

                  </button>

                  <span className="text-sm font-bold text-[#103f32]">
                    {page} / {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={
                      page >= totalPages || loading
                    }
                    onClick={() =>
                      setPage((previous) =>
                        Math.min(
                          previous + 1,
                          totalPages
                        )
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >

                    Next

                    <Icon
                      name="right"
                      className="h-4 w-4"
                    />

                  </button>

                </div>

              </div>

            )}

        </section>

        <section className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-5">

          <div className="flex items-start gap-3">

            <div className="rounded-xl bg-white p-3 text-[#075e46]">

              <Icon
                name="wallet"
                className="h-6 w-6"
              />

            </div>

            <div>

              <h3 className="font-bold text-[#103f32]">
                Payment Data Information
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Payment records are currently derived from
                marketplace orders. Payment methods, amounts
                and references are displayed when available
                in the database. An order reference is not
                a verified payment gateway transaction ID.
              </p>

            </div>

          </div>

        </section>

        <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-500 sm:flex-row">

          <p>Bechedaw Administration Dashboard</p>

          <p>Transaction Management</p>

        </footer>

      </div>

      {selectedTransaction && (

        <dialog
          ref={dialogRef}
          aria-labelledby="transaction-details-title"
          onCancel={(event) => {
            event.preventDefault();
            handleCloseDetails();
          }}
          onClose={() => {
            setSelectedTransaction(null);
            setDetailLoading(false);
            setDetailError("");
          }}
          onClick={(event) => {
            if (
              event.target === event.currentTarget
            ) {
              handleCloseDetails();
            }
          }}
          className="fixed inset-0 m-auto max-h-[92vh] w-[calc(100%-1.5rem)] max-w-4xl overflow-hidden rounded-2xl border-0 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-black/55 backdrop:backdrop-blur-sm"
        >

          <div className="flex max-h-[92vh] flex-col">

            <header className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 p-5 sm:p-7">

              <div>

                <div className="inline-flex rounded-xl bg-emerald-50 p-3 text-[#075e46]">

                  <Icon
                    name="receipt"
                    className="h-6 w-6"
                  />

                </div>

                <h2
                  id="transaction-details-title"
                  className="mt-3 text-2xl font-bold text-[#103f32]"
                >
                  Transaction Details
                </h2>

                <p className="mt-1 text-sm text-slate-600">
                  Review payment and associated order information.
                </p>

              </div>

              <button
                type="button"
                autoFocus
                onClick={handleCloseDetails}
                aria-label="Close transaction details"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 hover:bg-red-50 hover:text-red-600"
              >

                <Icon name="close" />

              </button>

            </header>

            <div className="space-y-6 overflow-y-auto p-5 sm:p-7">

              {detailLoading && (

                <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-[#075e46]">

                  <div className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-emerald-200 border-t-[#075e46]" />

                  Loading complete transaction details...

                </div>

              )}

              {detailError && (

                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >

                  <p className="font-semibold">
                    {detailError}
                  </p>

                  <p className="mt-1 text-xs">
                    Showing the available information
                    from the transaction directory.
                  </p>

                </div>

              )}

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

                  <p className="text-xs font-semibold text-slate-500">
                    Order Amount
                  </p>

                  <p className="mt-3 text-xl font-bold text-[#075e46]">
                    {formatAmount(
                      selectedTransaction.amount,
                      selectedTransaction.currency
                    )}
                  </p>

                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

                  <p className="mb-3 text-xs font-semibold text-slate-500">
                    Payment Status
                  </p>

                  <StatusBadge
                    status={
                      selectedTransaction.paymentStatus
                    }
                  />

                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

                  <p className="mb-3 text-xs font-semibold text-slate-500">
                    Refund Status
                  </p>

                  <StatusBadge
                    status={
                      selectedTransaction.refundStatus
                    }
                    type="refund"
                  />

                </div>

              </div>

              <section>

                <h3 className="mb-4 font-bold text-[#103f32]">
                  Order and Payment Information
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <DetailField
                    label="Order Reference"
                    value={
                      selectedTransaction.orderReference
                    }
                  />

                  <DetailField
                    label="Payment Reference"
                    value={
                      selectedTransaction.paymentReference
                    }
                  />

                  <DetailField
                    label="Payment Method"
                    value={
                      selectedTransaction.paymentMethod
                    }
                  />

                  <DetailField
                    label="Currency"
                    value={
                      selectedTransaction.currency
                    }
                  />

                  <DetailField
                    label="Order Created"
                    value={formatDate(
                      selectedTransaction.createdAt
                    )}
                  />

                  <DetailField
                    label="Last Updated"
                    value={formatDate(
                      selectedTransaction.updatedAt
                    )}
                  />

                </div>

              </section>

              <section>

                <h3 className="mb-4 font-bold text-[#103f32]">
                  Customer and Seller Information
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <PersonPanel
                    title="Customer / Buyer"
                    person={
                      selectedTransaction.buyer
                    }
                    fallback="Unknown Buyer"
                  />

                  <PersonPanel
                    title="Seller"
                    person={
                      selectedTransaction.seller
                    }
                    fallback="Unknown Seller"
                  />

                </div>

              </section>

              <section>

                <h3 className="mb-4 font-bold text-[#103f32]">
                  Product Information
                </h3>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <DetailField
                    label="Product Name"
                    value={
                      selectedTransaction.listing?.title
                    }
                  />

                  <DetailField
                    label="Listing Price"
                    value={formatAmount(
                      selectedTransaction.listing?.price
                    )}
                  />

                  <DetailField
                    label="Condition"
                    value={
                      selectedTransaction.listing?.condition
                    }
                  />

                  <DetailField
                    label="Location"
                    value={
                      selectedTransaction.listing?.location
                    }
                  />

                  <DetailField
                    label="Listing Status"
                    value={
                      selectedTransaction.listing?.status
                    }
                  />

                </div>

              </section>

              <section>

                <h3 className="mb-4 font-bold text-[#103f32]">
                  Refund Information
                </h3>

                <div className="space-y-3">

                  <DetailField
                    label="Refund Reason"
                    value={
                      selectedTransaction.refundReason ||
                      "No refund reason recorded"
                    }
                  />

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                    <DetailField
                      label="Refund Requested At"
                      value={formatDate(
                        selectedTransaction.refundRequestedAt
                      )}
                    />

                    <DetailField
                      label="Refund Reviewed At"
                      value={formatDate(
                        selectedTransaction.refundReviewedAt
                      )}
                    />

                  </div>

                  <DetailField
                    label="Administrator Note"
                    value={
                      selectedTransaction.refundAdminNote ||
                      "No administrator note recorded"
                    }
                  />

                </div>

              </section>

              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">

                <p className="text-sm font-bold text-blue-900">
                  Important Payment Information
                </p>

                <p className="mt-2 text-xs leading-6 text-blue-800">
                  Approval of a refund request does not
                  automatically confirm that payment has
                  been returned. Actual gateway processing
                  must be verified separately.
                </p>

              </div>

            </div>

            <footer className="flex shrink-0 justify-end border-t border-slate-200 bg-slate-50 p-5 sm:px-7">

              <button
                type="button"
                onClick={handleCloseDetails}
                className="w-full rounded-xl bg-[#075e46] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#064d3a] sm:w-auto"
              >
                Close Details
              </button>

            </footer>

          </div>

        </dialog>

      )}

    </main>
  );
}

export default function AdminTransactionsPage() {
  return (
    <RoleGuard requiredRole="admin">
      <AdminTransactionsContent />
    </RoleGuard>
  );
}
