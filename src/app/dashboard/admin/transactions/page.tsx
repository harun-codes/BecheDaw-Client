"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import {
  Wallet,
  ReceiptText,
  CircleCheck,
  Clock3,
  RefreshCw,
  Search,
  Eye,
  X,
  Undo2,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";

import { RoleGuard } from "@/components/auth/role-guard";
import { apiRequest } from "@/lib/api-client";
import { confirmModal } from "@/lib/confirm-modal";

type Person = {
  name?: string;
  email?: string;
  businessName?: string;
};

type Transaction = {
  _id: string;
  orderId: string;
  transactionId?: string;
  amount: number | null;
  currency: string;
  status: string;
  method?: string;
  createdAt?: string;
  paidAt?: string;
  refundedAt?: string;
  refundStatus?: string;
  stripeRefundId?: string;
  stripeRefundStatus?: string;

  buyer?: Person;
  seller?: Person;

  listing?: {
    title?: string;
  };

  order?: {
    status?: string;
    refundStatus?: string;
    refundReason?: string;
    refundAdminNote?: string;
  };
};

type Statistics = {
  currency: string;
  totalTransactions: number;
  paidPayments: number;
  pendingPayments: number;
  failedPayments: number;
  refundedPayments: number;
  totalPaidAmount: number;
  totalRefundedAmount: number;
  invalidAmounts: number;
};

type ResponseData = {
  success: boolean;
  statistics: Statistics[];
  transactions: Transaction[];

  pagination: {
    page: number;
    total: number;
    limit: number;
    totalPages: number;
  };
};

type RefundResponse = {
  success: boolean;
  message: string;
  refundStatus?: string;
};

function money(amount: number | null | undefined, currency = "BDT") {
  if (amount == null) return "N/A";

  return `${currency} ${amount.toLocaleString("en-BD", {
    maximumFractionDigits: 2,
  })}`;
}

function date(value?: string) {
  if (!value) return "N/A";

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) return "N/A";

  return parsed.toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dhaka",
  });
}

function StatusBadge({ status }: { status?: string }) {
  const value = status?.toLowerCase() || "unknown";

  const styles: Record<string, string> = {
    paid: "bg-emerald-100 text-emerald-700",
    succeeded: "bg-emerald-100 text-emerald-700",
    pending: "bg-amber-100 text-amber-700",
    failed: "bg-red-100 text-red-700",
    refunded: "bg-violet-100 text-violet-700",
    approved: "bg-blue-100 text-blue-700",
    rejected: "bg-red-100 text-red-700",
    completed: "bg-emerald-100 text-emerald-700",
    cancelled: "bg-slate-100 text-slate-600",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        styles[value] || "bg-slate-100 text-slate-600"
      }`}
    >
      {value.replaceAll("_", " ")}
    </span>
  );
}

function DetailsRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-slate-100 py-3 sm:flex-row sm:justify-between sm:gap-5">
      <span className="text-sm text-slate-500">{label}</span>

      <span className="break-all text-sm font-semibold text-slate-800 sm:max-w-[65%] sm:text-right">
        {value || "N/A"}
      </span>
    </div>
  );
}

function TransactionsContent() {
  const [data, setData] = useState<ResponseData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [refresh, setRefresh] = useState(0);

  const [selected, setSelected] = useState<Transaction | null>(null);

  const [processing, setProcessing] = useState(false);
  const [refundError, setRefundError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadTransactions() {
      try {
        setLoading(true);
        setError("");

        const params = new URLSearchParams({
          page: String(page),
          limit: "10",
          status,
          search: query,
        });

        const response = await apiRequest<ResponseData>(
          `/admin/transactions?${params.toString()}`,
        );

        if (!response.success) {
          throw new Error("Unable to load transactions");
        }

        if (active) {
          setData(response);
        }
      } catch (error) {
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load transactions",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadTransactions();

    return () => {
      active = false;
    };
  }, [page, status, query, refresh]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setPage(1);
    setQuery(search.trim());
  }

  async function processRefund() {
    if (!selected || processing) return;
    const confirmed = await confirmModal({
      title: selected.stripeRefundId
        ? "Check Refund Status?"
        : "Process Stripe Refund?",

      message: selected.stripeRefundId
        ? "Would you like to retrieve the latest refund status from Stripe?"
        : `Are you sure you want to process a full test refund of ${money(
            selected.amount,
            selected.currency,
          )}? The refund will be submitted to Stripe immediately.`,

      confirmText: selected.stripeRefundId ? "Check Status" : "Yes, Refund",

      cancelText: "Cancel",

      variant: selected.stripeRefundId ? "success" : "danger",
    });

    if (!confirmed) return;

    try {
      setProcessing(true);
      setRefundError("");
      setMessage("");

      const response = await apiRequest<RefundResponse>(
        `/admin/transactions/${selected._id}/process-refund`,
        {
          method: "POST",
        },
      );

      if (!response.success) {
        throw new Error(response.message);
      }

      setMessage(response.message);
      setSelected(null);
      setRefresh((previous) => previous + 1);
    } catch (error) {
      setRefundError(
        error instanceof Error ? error.message : "Unable to process refund",
      );
    } finally {
      setProcessing(false);
    }
  }

  const transactions = data?.transactions ?? [];

  const statistics = data?.statistics ?? [];

  const totalPages = data?.pagination.totalPages ?? 0;

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
            Manage Transactions
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor marketplace payments and refunds.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => setRefresh((value) => value + 1)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {message && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800"
        >
          <CircleCheck size={20} />

          {message}

          <button
            type="button"
            onClick={() => setMessage("")}
            className="ml-auto"
            aria-label="Dismiss message"
          >
            <X size={18} />
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {statistics.map((stats) => {
        const cards = [
          {
            label: "Total Transactions",
            value: stats.totalTransactions,
            icon: ReceiptText,
            color: "bg-blue-50 text-blue-700",
          },
          {
            label: "Paid Volume",
            value: money(stats.totalPaidAmount, stats.currency),
            icon: Wallet,
            color: "bg-emerald-50 text-emerald-700",
          },
          {
            label: "Successful Payments",
            value: stats.paidPayments,
            icon: CircleCheck,
            color: "bg-green-50 text-green-700",
          },
          {
            label: "Pending Payments",
            value: stats.pendingPayments,
            icon: Clock3,
            color: "bg-amber-50 text-amber-700",
          },
          {
            label: "Failed Payments",
            value: stats.failedPayments,
            icon: AlertCircle,
            color: "bg-red-50 text-red-700",
          },
          {
            label: "Refunded Amount",
            value: money(stats.totalRefundedAmount, stats.currency),
            icon: Undo2,
            color: "bg-violet-50 text-violet-700",
          },
        ];

        return (
          <section key={stats.currency} className="space-y-3">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {cards.map((card) => {
                const Icon = card.icon;

                return (
                  <div
                    key={card.label}
                    className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                  >
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${card.color}`}
                    >
                      <Icon size={23} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-500">
                        {card.label}
                      </p>

                      <h2 className="mt-1 break-words text-xl font-bold text-slate-900">
                        {card.value}
                      </h2>
                    </div>
                  </div>
                );
              })}
            </div>

            {stats.invalidAmounts > 0 && (
              <p className="text-sm text-amber-700">
                {stats.invalidAmounts} payment records have invalid amounts and
                require review.
              </p>
            )}
          </section>
        );
      })}

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="space-y-4 border-b border-slate-100 p-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Payment Transactions
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {data?.pagination.total ?? 0} transactions found
            </p>
          </div>

          <div className="flex flex-col gap-3 lg:flex-row">
            <form onSubmit={handleSearch} className="flex min-w-0 flex-1 gap-2">
              <div className="relative min-w-0 flex-1">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Transaction or order ID"
                  aria-label="Search transactions"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-3 text-sm outline-none focus:border-emerald-600"
                />
              </div>

              <button
                type="submit"
                className="rounded-xl bg-[#075e46] px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
              >
                Search
              </button>
            </form>

            <select
              aria-label="Filter payment status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-600"
            >
              <option value="all">All Payments</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
              <option value="cancelled">Cancelled</option>
              <option value="expired">Expired</option>
              <option value="unpaid">Unpaid</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4 p-5">
            {Array.from({ length: 5 }).map((_, index) => (
              <div
                key={index}
                className="h-16 animate-pulse rounded-xl bg-slate-100"
              />
            ))}
          </div>
        ) : error ? (
          <div className="p-10 text-center">
            <button
              type="button"
              onClick={() => setRefresh((value) => value + 1)}
              className="font-semibold text-[#075e46]"
            >
              Try Again
            </button>
          </div>
        ) : transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
            <ReceiptText size={42} className="text-slate-300" />

            <h3 className="mt-4 font-semibold text-slate-800">
              No transactions found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Try adjusting your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto lg:block">
              <table className="w-full min-w-[1000px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    {[
                      "Transaction",
                      "Buyer",
                      "Seller",
                      "Amount",
                      "Method",
                      "Status",
                      "Refund",
                      "Action",
                    ].map((heading) => (
                      <th key={heading} className="px-5 py-4 font-semibold">
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {transactions.map((item) => (
                    <tr key={item._id} className="transition hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {item.transactionId || item._id}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          Order #{item.orderId}
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          {date(item.createdAt)}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">
                          {item.buyer?.name || "Unknown"}
                        </p>

                        <p className="text-xs text-slate-500">
                          {item.buyer?.email}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">
                          {item.seller?.businessName ||
                            item.seller?.name ||
                            "Unknown"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-bold text-[#075e46]">
                        {money(item.amount, item.currency)}
                      </td>

                      <td className="px-5 py-4 capitalize">
                        {item.method || "Unknown"}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={item.status} />
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={item.refundStatus} />
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          aria-label="View transaction"
                          onClick={() => {
                            setSelected(item);
                            setRefundError("");
                          }}
                          className="rounded-lg bg-emerald-50 p-2.5 text-[#075e46] hover:bg-emerald-100"
                        >
                          <Eye size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-slate-100 lg:hidden">
              {transactions.map((item) => (
                <div key={item._id} className="space-y-3 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-all text-sm font-bold text-slate-900">
                        {item.transactionId || item._id}
                      </p>

                      <p className="mt-1 break-all text-xs text-slate-500">
                        Order #{item.orderId}
                      </p>
                    </div>

                    <StatusBadge status={item.status} />
                  </div>

                  <p className="text-lg font-bold text-[#075e46]">
                    {money(item.amount, item.currency)}
                  </p>

                  <div className="space-y-1 text-sm text-slate-600">
                    <p>Buyer — {item.buyer?.name || "N/A"}</p>

                    <p>
                      Seller —{" "}
                      {item.seller?.businessName || item.seller?.name || "N/A"}
                    </p>

                    <p>Method — {item.method}</p>

                    <p>Refund — {item.refundStatus}</p>

                    <p>{date(item.createdAt)}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelected(item);
                      setRefundError("");
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-50 py-3 text-sm font-semibold text-[#075e46]"
                  >
                    <Eye size={17} />
                    View Details
                  </button>
                </div>
              ))}
            </div>
          </>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between gap-3 border-t border-slate-100 p-4">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((value) => value - 1)}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span className="text-sm text-slate-600">
              {page} / {totalPages}
            </span>

            <button
              type="button"
              disabled={page >= totalPages || loading}
              onClick={() => setPage((value) => value + 1)}
              className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </section>

      {selected && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Transaction details"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-xl"
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white p-5">
              <h2 className="text-lg font-bold text-slate-900">
                Transaction Details
              </h2>

              <button
                type="button"
                disabled={processing}
                aria-label="Close transaction details"
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-5">
              <div className="mb-5 rounded-2xl bg-[#075e46] p-6 text-white">
                <p className="text-sm text-emerald-100">Transaction Amount</p>

                <h3 className="mt-2 text-3xl font-bold">
                  {money(selected.amount, selected.currency)}
                </h3>

                <div className="mt-4">
                  <StatusBadge status={selected.status} />
                </div>
              </div>

              <DetailsRow
                label="Transaction ID"
                value={selected.transactionId}
              />

              <DetailsRow label="Order ID" value={selected.orderId} />

              <DetailsRow label="Product" value={selected.listing?.title} />

              <DetailsRow label="Buyer" value={selected.buyer?.name} />

              <DetailsRow label="Buyer Email" value={selected.buyer?.email} />

              <DetailsRow
                label="Seller"
                value={selected.seller?.businessName || selected.seller?.name}
              />

              <DetailsRow label="Seller Email" value={selected.seller?.email} />

              <DetailsRow label="Payment Method" value={selected.method} />

              <DetailsRow label="Order Status" value={selected.order?.status} />

              <DetailsRow label="Payment Date" value={date(selected.paidAt)} />

              <DetailsRow label="Refund Status" value={selected.refundStatus} />

              {selected.order?.refundReason && (
                <DetailsRow
                  label="Refund Reason"
                  value={selected.order.refundReason}
                />
              )}

              {selected.order?.refundAdminNote && (
                <DetailsRow
                  label="Admin Note"
                  value={selected.order.refundAdminNote}
                />
              )}

              {selected.stripeRefundId && (
                <DetailsRow
                  label="Stripe Refund ID"
                  value={selected.stripeRefundId}
                />
              )}

              {selected.stripeRefundStatus && (
                <DetailsRow
                  label="Stripe Refund Status"
                  value={selected.stripeRefundStatus}
                />
              )}

              {selected.refundedAt && (
                <DetailsRow
                  label="Refund Date"
                  value={date(selected.refundedAt)}
                />
              )}

              {refundError && (
                <div
                  role="alert"
                  className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700"
                >
                  {refundError}
                </div>
              )}
              {(selected.stripeRefundStatus === "failed" ||
                selected.stripeRefundStatus === "canceled") && (
                <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4">
                  <h3 className="font-semibold text-red-800">
                    Refund Requires Attention
                  </h3>

                  <p className="mt-2 text-sm text-red-700">
                    Stripe could not complete this refund. Please review the
                    transaction in the Stripe Dashboard.
                  </p>
                </div>
              )}

              {selected.stripeRefundStatus === "pending" && (
                <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <h3 className="font-semibold text-amber-800">
                    Refund Processing
                  </h3>

                  <p className="mt-2 text-sm text-amber-700">
                    Stripe is processing this refund. The payment status will
                    update automatically.
                  </p>
                </div>
              )}

              {selected.stripeRefundStatus === "succeeded" && (
                <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <h3 className="flex items-center gap-2 font-semibold text-emerald-800">
                    <CircleCheck size={19} />
                    Refund Completed
                  </h3>

                  <p className="mt-2 text-sm text-emerald-700">
                    The full payment has been refunded successfully.
                  </p>
                </div>
              )}

              {selected.status === "paid" &&
                selected.refundStatus === "approved" &&
                selected.stripeRefundStatus !== "failed" &&
                selected.stripeRefundStatus !== "canceled" && (
                  <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <p className="mb-3 text-sm text-amber-800">
                      This refund request has been approved. Stripe test mode
                      only.
                    </p>

                    <button
                      type="button"
                      disabled={processing}
                      onClick={processRefund}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-3 font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
                    >
                      {processing ? (
                        <RefreshCw size={18} className="animate-spin" />
                      ) : (
                        <Undo2 size={18} />
                      )}

                      {processing
                        ? "Processing..."
                        : selected.stripeRefundId
                          ? "Check Refund Status"
                          : "Process Stripe Refund"}
                    </button>
                  </div>
                )}

              <button
                type="button"
                disabled={processing}
                onClick={() => setSelected(null)}
                className="mt-5 w-full rounded-xl border border-slate-200 py-3 font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminTransactionsPage() {
  return (
    <RoleGuard requiredRole="admin">
      <TransactionsContent />
    </RoleGuard>
  );
}
