"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";

import Link from "next/link";

import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Eye,
  LoaderCircle,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
  Undo2,
  X,
  XCircle,
} from "lucide-react";

import { RoleGuard } from "@/components/auth/role-guard";
import { apiRequest } from "@/lib/api-client";
import { confirmModal } from "@/lib/confirm-modal";

type OrderParty = {
  name?: string;
  email?: string;
  phone?: string;
  address?: unknown;
  profileImage?: string;
  businessName?: string;
};

type ListingImage =
  | string
  | {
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
  refundAdminNote?: string | null;
  refundRequestedAt?: string | null;
  refundReviewedAt?: string | null;
  refundedAt?: string | null;
  stripeRefundId?: string | null;
  stripeRefundStatus?: string | null;
  refundRequiresReview?: boolean;
  refundFailureReason?: string | null;
};

type OrdersResponse = {
  success: boolean;
  message?: string;
  count: number;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  orders: Order[];
};

type OrderDetailsResponse = {
  success: boolean;
  message?: string;
  order: Order;
};

type RefundResponse = {
  success: boolean;
  message?: string;
  order?: Order;
};

type RefundAction = "approve" | "reject";

const ORDER_STATUS_OPTIONS = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

const PAYMENT_STATUS_OPTIONS = ["unpaid", "paid", "failed", "refunded"];

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-[#075e46] focus:ring-2 focus:ring-emerald-100";

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#075e46] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#064d3a] disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50";

function formatPrice(value?: number | string) {
  if (value === undefined || value === null || value === "") {
    return "N/A";
  }

  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "N/A";
  }

  return `৳${new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

function formatDate(value?: string | null) {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: "Asia/Dhaka",
  }).format(date);
}

function formatStatus(value?: string | null) {
  if (!value) return "N/A";

  return value
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatAddress(value: unknown): string {
  if (!value) return "Not provided";

  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "object" && !Array.isArray(value)) {
    const entries = Object.entries(value as Record<string, unknown>).filter(
      ([, item]) =>
        item !== null &&
        item !== undefined &&
        typeof item !== "object" &&
        String(item).trim() !== "",
    );

    return entries.length
      ? entries
          .map(([key, item]) => `${formatStatus(key)}: ${String(item)}`)
          .join(" • ")
      : "Not provided";
  }

  return String(value);
}

function getListingImage(listing?: OrderListing | null) {
  const image = listing?.images?.[0];

  if (typeof image === "string") {
    return image;
  }

  return image?.url ?? "";
}

function getInitials(name?: string) {
  if (!name) return "NA";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function StatusBadge({ status }: { status?: string | null }) {
  const value = status?.toLowerCase() || "none";

  const styles: Record<string, string> = {
    pending: "bg-amber-100 text-amber-800",
    confirmed: "bg-blue-100 text-blue-800",
    shipped: "bg-indigo-100 text-indigo-800",
    delivered: "bg-emerald-100 text-emerald-800",
    cancelled: "bg-red-100 text-red-800",
    canceled: "bg-red-100 text-red-800",
    refunded: "bg-purple-100 text-purple-800",
    paid: "bg-green-100 text-green-800",
    unpaid: "bg-orange-100 text-orange-800",
    failed: "bg-red-100 text-red-800",
    approved: "bg-emerald-100 text-emerald-800",
    rejected: "bg-red-100 text-red-800",
    completed: "bg-green-100 text-green-800",
    succeeded: "bg-green-100 text-green-800",
    processing: "bg-blue-100 text-blue-800",
    none: "bg-gray-100 text-gray-600",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold ${
        styles[value] || "bg-gray-100 text-gray-700"
      }`}
    >
      {formatStatus(value)}
    </span>
  );
}

function DetailField({ label, value }: { label: string; value?: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
        {label}
      </p>

      <div className="mt-1.5 break-words text-sm font-semibold text-gray-800">
        {value === undefined || value === null || value === "" ? "N/A" : value}
      </div>
    </div>
  );
}

function ProductImage({
  listing,
  large = false,
}: {
  listing?: OrderListing | null;
  large?: boolean;
}) {
  const source = getListingImage(listing);

  const [failedSource, setFailedSource] = useState("");

  const size = large ? "h-28 w-full sm:w-32" : "h-12 w-12";

  if (!source || source === failedSource) {
    return (
      <div
        className={`${size} flex shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-[#075e46]`}
      >
        <Package size={large ? 32 : 21} />
      </div>
    );
  }

  return (
    <img
      src={source}
      alt={listing?.title || "Product"}
      loading="lazy"
      onError={() => setFailedSource(source)}
      className={`${size} shrink-0 rounded-xl border border-gray-200 object-cover`}
    />
  );
}

function PartyCard({
  party,
  type,
}: {
  party?: OrderParty | null;
  type: "buyer" | "seller";
}) {
  const isSeller = type === "seller";

  const name = isSeller ? party?.businessName || party?.name : party?.name;

  return (
    <div className="rounded-xl border border-gray-200 bg-[#fafcfb] p-5">
      <h3 className="mb-4 font-bold text-[#103f32]">
        {isSeller ? "Seller Information" : "Buyer Information"}
      </h3>

      <div className="flex items-center gap-3">
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-bold ${
            isSeller
              ? "bg-blue-100 text-blue-700"
              : "bg-green-100 text-[#075e46]"
          }`}
        >
          {getInitials(name)}
        </div>

        <div className="min-w-0">
          <p className="break-words font-bold text-gray-900">
            {name || (isSeller ? "Unknown Seller" : "Unknown Buyer")}
          </p>

          <p className="mt-1 break-all text-xs text-gray-500">
            {party?.email || "N/A"}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <DetailField label="Phone" value={party?.phone} />

        <DetailField label="Address" value={formatAddress(party?.address)} />
      </div>
    </div>
  );
}

function StatisticsCard({
  title,
  value,
  description,
  icon,
  color,
}: {
  title: string;
  value: ReactNode;
  description: string;
  icon: ReactNode;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-gray-500">{title}</p>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}
        >
          {icon}
        </div>
      </div>

      <h2 className="mt-3 text-3xl font-bold text-[#103f32]">{value}</h2>

      <p className="mt-2 text-xs text-gray-500">{description}</p>
    </div>
  );
}

function RefundSection({
  order,
  onUpdated,
  onBusyChange,
}: {
  order: Order;
  onUpdated: (order: Order, message: string) => void;
  onBusyChange: (busy: boolean) => void;
}) {
  const [adminNote, setAdminNote] = useState("");

  const [processing, setProcessing] = useState<RefundAction | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const requestLock = useRef(false);

  const refundStatus = order.refundStatus?.trim().toLowerCase() || "none";

  const paymentStatus = order.paymentStatus?.trim().toLowerCase();

  const stripeStatus = order.stripeRefundStatus?.trim().toLowerCase();

  const requiresReview =
    order.refundRequiresReview ||
    stripeStatus === "failed" ||
    stripeStatus === "canceled";

  const canReview =
    refundStatus === "pending" && paymentStatus === "paid" && !requiresReview;

  const handleDecision = async (action: RefundAction) => {
    if (requestLock.current || !canReview) return;

    const note = adminNote.trim();

    if (action === "reject" && !note) {
      setError("Please provide a reason for rejecting this refund.");
      return;
    }

    if (note.length > 500) {
      setError("Admin note cannot exceed 500 characters.");
      return;
    }
    const confirmed = await confirmModal({
      title: action === "approve" ? "Approve Refund?" : "Reject Refund?",

      message:
        action === "approve"
          ? `Are you sure you want to approve the refund request of ${formatPrice(
              order.amount ?? order.totalAmount,
            )} for order #${order._id
              .slice(-8)
              .toUpperCase()}? You will need to process the refund through Stripe separately.`
          : `Are you sure you want to reject the refund request for order #${order._id
              .slice(-8)
              .toUpperCase()}?`,

      confirmText: action === "approve" ? "Yes, Approve" : "Yes, Reject",

      cancelText: "Cancel",

      variant: action === "approve" ? "success" : "danger",
    });

    if (!confirmed) return;

    requestLock.current = true;
    onBusyChange(true);
    setProcessing(action);
    setError("");
    setSuccess("");

    try {
      const result = await apiRequest<RefundResponse>(
        `/admin/orders/${encodeURIComponent(order._id)}/refund`,
        {
          method: "PATCH",
          body: JSON.stringify({
            action,
            adminNote: note,
          }),
        },
      );

      if (!result.success) {
        throw new Error(result.message || "Unable to review refund request.");
      }

      const message =
        result.message ||
        (action === "approve"
          ? "Refund request approved successfully."
          : "Refund request rejected successfully.");

      const updatedOrder: Order = {
        ...order,
        refundStatus: action === "approve" ? "approved" : "rejected",
        refundAdminNote: note,
        ...result.order,
      };

      setSuccess(message);
      setAdminNote("");

      onUpdated(updatedOrder, message);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to process refund decision.",
      );
    } finally {
      requestLock.current = false;
      setProcessing(null);
      onBusyChange(false);
    }
  };

  if (refundStatus === "none" && !order.refundReason && !order.stripeRefundId) {
    return (
      <div className="rounded-xl border border-gray-200 bg-gray-50 p-5 md:col-span-2">
        <div className="flex items-center gap-3">
          <Undo2 size={20} className="text-gray-400" />

          <div>
            <h3 className="font-semibold text-gray-800">Refund Information</h3>

            <p className="mt-1 text-sm text-gray-500">
              No refund request has been submitted.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-purple-200 bg-white md:col-span-2">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-purple-100 bg-purple-50 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700">
            <Undo2 size={23} />
          </div>

          <div>
            <h3 className="font-bold text-purple-900">Refund Information</h3>

            <p className="mt-1 text-xs text-purple-600">
              Review and manage buyer refund requests
            </p>
          </div>
        </div>

        <StatusBadge status={refundStatus} />
      </div>

      <div className="space-y-5 p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Refund Amount
            </p>

            <p className="mt-2 text-xl font-bold text-[#075e46]">
              {formatPrice(order.amount ?? order.totalAmount)}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <DetailField
              label="Requested At"
              value={formatDate(order.refundRequestedAt)}
            />
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            Buyer Refund Reason
          </p>

          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-gray-800">
            {order.refundReason || "No reason provided."}
          </p>
        </div>

        {order.refundAdminNote && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              Admin Note
            </p>

            <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-blue-900">
              {order.refundAdminNote}
            </p>
          </div>
        )}

        {order.refundReviewedAt && (
          <DetailField
            label="Reviewed At"
            value={formatDate(order.refundReviewedAt)}
          />
        )}

        {order.stripeRefundId && (
          <DetailField
            label="Stripe Refund ID"
            value={<span className="break-all">{order.stripeRefundId}</span>}
          />
        )}

        {order.stripeRefundStatus && (
          <DetailField
            label="Stripe Refund Status"
            value={<StatusBadge status={order.stripeRefundStatus} />}
          />
        )}

        {order.refundedAt && (
          <DetailField
            label="Refund Completed At"
            value={formatDate(order.refundedAt)}
          />
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={19} className="shrink-0" />
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800"
          >
            <CheckCircle2 size={19} className="shrink-0" />
            {success}
          </div>
        )}

        {canReview && (
          <div className="space-y-4 border-t border-gray-200 pt-5">
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
              <h4 className="flex items-center gap-2 text-sm font-bold text-amber-800">
                <AlertCircle size={18} />
                Refund Approval Required
              </h4>

              <p className="mt-2 text-sm leading-6 text-amber-700">
                Review the buyer&apos;s request before making a decision.
                Approved refunds can be processed from Manage Transactions.
              </p>
            </div>

            <div>
              <label
                htmlFor="refundAdminNote"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Admin Note
              </label>

              <textarea
                id="refundAdminNote"
                rows={4}
                maxLength={500}
                disabled={processing !== null}
                value={adminNote}
                onChange={(event) => {
                  setAdminNote(event.target.value);
                  setError("");
                }}
                placeholder="Write an approval note or rejection reason..."
                className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-[#075e46] focus:bg-white focus:ring-2 focus:ring-emerald-100 disabled:opacity-60"
              />

              <div className="mt-2 flex items-center justify-between gap-3">
                <p className="text-xs text-gray-500">
                  Required when rejecting a refund.
                </p>

                <span className="text-xs text-gray-400">
                  {adminNote.length}/500
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={processing !== null}
                onClick={() => void handleDecision("approve")}
                className={primaryButton}
              >
                {processing === "approve" ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    Approving...
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={19} />
                    Approve Refund
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={processing !== null}
                onClick={() => void handleDecision("reject")}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {processing === "reject" ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    Rejecting...
                  </>
                ) : (
                  <>
                    <XCircle size={19} />
                    Reject Refund
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {requiresReview ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <h4 className="flex items-center gap-2 font-bold text-red-800">
              <AlertCircle size={19} />
              Refund Requires Attention
            </h4>

            <p className="mt-2 text-sm leading-6 text-red-700">
              {order.refundFailureReason ||
                "Please review this refund in Stripe Dashboard."}
            </p>
          </div>
        ) : refundStatus === "approved" ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
            <h4 className="flex items-center gap-2 font-bold text-emerald-800">
              <CheckCircle2 size={20} />
              Refund Request Approved
            </h4>

            <p className="mt-2 text-sm leading-6 text-emerald-700">
              {stripeStatus === "pending"
                ? "Stripe is processing this refund."
                : "Go to Manage Transactions to process this refund through Stripe."}
            </p>

            <Link
              href="/dashboard/admin/transactions"
              className={`${primaryButton} mt-4`}
            >
              Manage Transactions
              <ArrowRight size={17} />
            </Link>
          </div>
        ) : refundStatus === "rejected" ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <h4 className="flex items-center gap-2 font-bold text-red-800">
              <XCircle size={20} />
              Refund Request Rejected
            </h4>

            <p className="mt-2 text-sm text-red-700">
              This refund request has been rejected.
            </p>
          </div>
        ) : refundStatus === "completed" ? (
          <div className="rounded-xl border border-green-200 bg-green-50 p-4">
            <h4 className="flex items-center gap-2 font-bold text-green-800">
              <CheckCircle2 size={20} />
              Refund Successfully Completed
            </h4>

            <p className="mt-2 text-sm text-green-700">
              The payment has been refunded successfully.
            </p>
          </div>
        ) : refundStatus === "pending" && paymentStatus !== "paid" ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            Only paid orders are eligible for refund approval.
          </div>
        ) : null}
      </div>
    </div>
  );
}

function OrderDetailsModal({
  order,
  loading,
  error,
  onClose,
  onRetry,
  onUpdated,
}: {
  order: Order;
  loading: boolean;
  error: string;
  onClose: () => void;
  onRetry: () => void;
  onUpdated: (order: Order, message: string) => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    const previousOverflow = document.body.style.overflow;

    if (!dialog.open) {
      dialog.showModal();
    }

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="order-details-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) {
          onClose();
        }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !busy) {
          onClose();
        }
      }}
      className="fixed inset-0 m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-4xl overflow-hidden rounded-2xl bg-white p-0 text-gray-900 shadow-2xl backdrop:bg-black/50 backdrop:backdrop-blur-sm"
    >
      <div className="flex max-h-[92dvh] flex-col">
        <header className="flex shrink-0 items-center justify-between border-b border-gray-200 px-5 py-5 sm:px-7">
          <div>
            <h2
              id="order-details-title"
              className="text-xl font-bold text-[#103f32] sm:text-2xl"
            >
              Order Details
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              #{order._id.slice(-8).toUpperCase()}
            </p>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close order details"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-600 transition hover:bg-gray-200 disabled:opacity-50"
          >
            <X size={21} />
          </button>
        </header>

        <div className="min-h-0 overflow-y-auto p-5 sm:p-7">
          {loading ? (
            <div className="flex flex-col items-center justify-center gap-3 py-20">
              <LoaderCircle size={36} className="animate-spin text-[#075e46]" />

              <p className="text-sm text-gray-500">Loading order details...</p>
            </div>
          ) : error ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-5"
            >
              <p className="text-sm text-red-700">{error}</p>

              <button
                type="button"
                onClick={onRetry}
                className="mt-3 text-sm font-bold text-red-800 underline"
              >
                Try Again
              </button>
            </div>
          ) : (
            <>
              <div className="mb-6 flex flex-wrap items-center gap-3">
                <StatusBadge status={order.status} />

                <StatusBadge status={order.paymentStatus} />

                <span className="text-xs text-gray-500">
                  Created {formatDate(order.createdAt)}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <PartyCard party={order.buyer} type="buyer" />

                <PartyCard party={order.seller} type="seller" />

                <div className="rounded-xl border border-gray-200 bg-white p-5 md:col-span-2">
                  <h3 className="mb-4 font-bold text-[#103f32]">
                    Product Information
                  </h3>

                  <div className="flex flex-col gap-5 sm:flex-row">
                    <ProductImage listing={order.listing} large />

                    <div className="grid min-w-0 flex-1 grid-cols-1 gap-4 sm:grid-cols-2">
                      <DetailField
                        label="Product"
                        value={order.listing?.title}
                      />

                      <DetailField
                        label="Product Price"
                        value={formatPrice(order.listing?.price)}
                      />

                      <DetailField
                        label="Condition"
                        value={order.listing?.condition}
                      />

                      <DetailField
                        label="Location"
                        value={order.listing?.location}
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
                      value={
                        <span className="text-lg font-bold text-[#075e46]">
                          {formatPrice(order.amount ?? order.totalAmount)}
                        </span>
                      }
                    />

                    <DetailField
                      label="Payment Method"
                      value={order.paymentMethod}
                    />

                    <DetailField
                      label="Transaction ID"
                      value={
                        <span className="break-all">
                          {order.transactionId || "N/A"}
                        </span>
                      }
                    />

                    <DetailField
                      label="Payment Status"
                      value={<StatusBadge status={order.paymentStatus} />}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-gray-200 bg-[#fafcfb] p-5">
                  <h3 className="mb-4 font-bold text-[#103f32]">
                    Order Information
                  </h3>

                  <div className="space-y-4">
                    <DetailField
                      label="Order ID"
                      value={<span className="break-all">{order._id}</span>}
                    />

                    <DetailField label="Quantity" value={order.quantity ?? 1} />

                    <DetailField
                      label="Created At"
                      value={formatDate(order.createdAt)}
                    />

                    <DetailField
                      label="Last Updated"
                      value={formatDate(order.updatedAt)}
                    />
                  </div>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 md:col-span-2">
                  <h3 className="mb-3 font-bold text-[#103f32]">
                    Shipping Address
                  </h3>

                  <p className="break-words text-sm leading-7 text-gray-700">
                    {formatAddress(order.shippingAddress)}
                  </p>
                </div>

                <RefundSection
                  key={order._id}
                  order={order}
                  onUpdated={onUpdated}
                  onBusyChange={setBusy}
                />
              </div>
            </>
          )}
        </div>

        <footer className="flex shrink-0 justify-end border-t border-gray-200 bg-gray-50 px-5 py-4 sm:px-7">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className={primaryButton}
          >
            Close Details
          </button>
        </footer>
      </div>
    </dialog>
  );
}

function AdminOrdersContent() {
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

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const [detailLoading, setDetailLoading] = useState(false);

  const [detailError, setDetailError] = useState("");

  const detailRequestId = useRef(0);
  const listRequestId = useRef(0);

  const loadOrders = useCallback(
    async (background = false) => {
      const requestId = ++listRequestId.current;

      if (dateFrom && dateTo && dateFrom > dateTo) {
        setError("From date cannot be after the to date.");
        setLoading(false);
        setRefreshing(false);
        return;
      }

      if (background) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });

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
          `/admin/orders?${params.toString()}`,
        );

        if (!result.success) {
          throw new Error(result.message || "Unable to retrieve orders.");
        }

        if (requestId !== listRequestId.current) {
          return;
        }

        setOrders(Array.isArray(result.orders) ? result.orders : []);

        setTotal(result.total ?? 0);
        setTotalPages(result.totalPages ?? 0);
      } catch (err) {
        if (requestId === listRequestId.current) {
          setError(
            err instanceof Error ? err.message : "Unable to retrieve orders.",
          );
        }
      } finally {
        if (requestId === listRequestId.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [page, limit, search, statusFilter, paymentFilter, dateFrom, dateTo],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadOrders();
    }, 0);

    return () => {
      window.clearTimeout(timer);
      listRequestId.current += 1;
    };
  }, [loadOrders]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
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
    setError("");
  };

  const openOrderDetails = async (order: Order) => {
    const requestId = ++detailRequestId.current;

    setSelectedOrder(order);
    setDetailLoading(true);
    setDetailError("");

    try {
      const result = await apiRequest<OrderDetailsResponse>(
        `/admin/orders/${encodeURIComponent(order._id)}`,
      );

      if (!result.success || !result.order) {
        throw new Error(result.message || "Unable to retrieve order details.");
      }

      if (requestId === detailRequestId.current) {
        setSelectedOrder(result.order);
      }
    } catch (err) {
      if (requestId === detailRequestId.current) {
        setDetailError(
          err instanceof Error ? err.message : "Unable to load order details.",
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

  const handleRefundUpdated = (updatedOrder: Order, message: string) => {
    setNotice(message);

    setSelectedOrder((previous) =>
      previous?._id === updatedOrder._id
        ? {
            ...previous,
            ...updatedOrder,
          }
        : previous,
    );

    setOrders((previous) =>
      previous.map((order) =>
        order._id === updatedOrder._id
          ? {
              ...order,
              ...updatedOrder,
            }
          : order,
      ),
    );

    void loadOrders(true);
  };

  const currentPageTotal = Math.max(totalPages, 1);

  const firstItem = total === 0 ? 0 : (page - 1) * limit + 1;

  const lastItem = Math.min(page * limit, total);

  return (
    <main className="min-h-screen min-w-0 bg-[#f5f7f5] p-4 sm:p-6 lg:p-8">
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
            disabled={loading || refreshing}
            onClick={() => void loadOrders(true)}
            className={primaryButton}
          >
            <RefreshCw size={17} className={refreshing ? "animate-spin" : ""} />

            {refreshing ? "Refreshing..." : "Refresh Data"}
          </button>
        </header>

        {error && (
          <div
            role="alert"
            className="mb-6 flex flex-col justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-2">
              <AlertCircle size={19} />
              {error}
            </div>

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
            className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 size={19} />
              {notice}
            </div>

            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => setNotice("")}
            >
              <X size={19} />
            </button>
          </div>
        )}

        <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <StatisticsCard
            title="Matching Orders"
            value={total}
            description="Orders matching current filters"
            icon={<ClipboardList size={23} />}
            color="bg-blue-50 text-blue-700"
          />

          <StatisticsCard
            title="Orders on This Page"
            value={orders.length}
            description="Currently displayed records"
            icon={<ShoppingBag size={23} />}
            color="bg-emerald-50 text-emerald-700"
          />

          <StatisticsCard
            title="Current Page"
            value={`${page} / ${currentPageTotal}`}
            description="Server-side pagination"
            icon={<Package size={23} />}
            color="bg-purple-50 text-purple-700"
          />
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
              <div className="relative min-w-0 flex-1">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="search"
                  aria-label="Search orders"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search by order ID, buyer or seller..."
                  className={`${inputClass} pl-11`}
                />
              </div>

              <div className="flex gap-3">
                <button type="submit" className={`${primaryButton} flex-1`}>
                  <Search size={17} />
                  Search
                </button>

                <button
                  type="button"
                  onClick={clearFilters}
                  className={`${secondaryButton} flex-1`}
                >
                  Clear
                </button>
              </div>
            </form>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              <label className="block min-w-0">
                <span className="mb-2 block text-sm font-semibold text-gray-700">
                  Order Status
                </span>

                <select
                  value={statusFilter}
                  onChange={(event) => {
                    setStatusFilter(event.target.value);
                    setPage(1);
                  }}
                  className={inputClass}
                >
                  <option value="all">All Orders</option>

                  {ORDER_STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {formatStatus(status)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block min-w-0">
                <span className="mb-2 block text-sm font-semibold text-gray-700">
                  Payment Status
                </span>

                <select
                  value={paymentFilter}
                  onChange={(event) => {
                    setPaymentFilter(event.target.value);
                    setPage(1);
                  }}
                  className={inputClass}
                >
                  <option value="all">All Payments</option>

                  {PAYMENT_STATUS_OPTIONS.map((status) => (
                    <option key={status} value={status}>
                      {formatStatus(status)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block min-w-0">
                <span className="mb-2 block text-sm font-semibold text-gray-700">
                  From Date
                </span>

                <input
                  type="date"
                  value={dateFrom}
                  max={dateTo || undefined}
                  onChange={(event) => {
                    setDateFrom(event.target.value);
                    setPage(1);
                  }}
                  className={inputClass}
                />
              </label>

              <label className="block min-w-0">
                <span className="mb-2 block text-sm font-semibold text-gray-700">
                  To Date
                </span>

                <input
                  type="date"
                  value={dateTo}
                  min={dateFrom || undefined}
                  onChange={(event) => {
                    setDateTo(event.target.value);
                    setPage(1);
                  }}
                  className={inputClass}
                />
              </label>

              <label className="block min-w-0">
                <span className="mb-2 block text-sm font-semibold text-gray-700">
                  Records Per Page
                </span>

                <select
                  value={limit}
                  onChange={(event) => {
                    setLimit(Number(event.target.value));
                    setPage(1);
                  }}
                  className={inputClass}
                >
                  <option value={10}>10 Orders</option>
                  <option value={20}>20 Orders</option>
                  <option value={50}>50 Orders</option>
                  <option value={100}>100 Orders</option>
                </select>
              </label>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4 p-6">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="flex animate-pulse items-center gap-4"
                >
                  <div className="h-14 w-14 rounded-xl bg-gray-100" />

                  <div className="flex-1 space-y-3">
                    <div className="h-4 w-2/3 rounded bg-gray-100" />
                    <div className="h-3 w-1/3 rounded bg-gray-100" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
              <AlertCircle size={42} className="text-red-400" />

              <p className="mt-4 font-semibold text-gray-700">
                Unable to display orders
              </p>

              <button
                type="button"
                onClick={() => void loadOrders()}
                className={`${primaryButton} mt-5`}
              >
                Try Again
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-[#075e46]">
                <ShoppingBag size={36} />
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
                className={`${primaryButton} mt-5`}
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full min-w-[1250px] text-left text-sm">
                  <thead className="border-b border-gray-200 bg-gray-50">
                    <tr>
                      {[
                        "Order ID",
                        "Product",
                        "Buyer",
                        "Seller",
                        "Amount",
                        "Payment",
                        "Order Status",
                        "Refund",
                        "Date",
                        "Action",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="whitespace-nowrap px-5 py-4 text-xs font-bold uppercase tracking-wide text-gray-500"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {orders.map((order) => (
                      <tr
                        key={order._id}
                        className="transition hover:bg-[#f8fcfa]"
                      >
                        <td className="px-5 py-5">
                          <p className="whitespace-nowrap font-bold text-[#103f32]">
                            #{order._id.slice(-8).toUpperCase()}
                          </p>

                          <p className="mt-1 max-w-32 break-all text-xs text-gray-400">
                            {order._id}
                          </p>
                        </td>

                        <td className="px-5 py-5">
                          <div className="flex items-center gap-3">
                            <ProductImage listing={order.listing} />

                            <div className="min-w-32 max-w-48">
                              <p className="line-clamp-2 font-semibold text-gray-800">
                                {order.listing?.title || "Listing unavailable"}
                              </p>

                              <p className="mt-1 text-xs capitalize text-gray-500">
                                {order.listing?.condition || "N/A"}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-5">
                          <p className="font-medium text-gray-800">
                            {order.buyer?.name || "Unknown Buyer"}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {order.buyer?.email || "N/A"}
                          </p>
                        </td>

                        <td className="px-5 py-5">
                          <p className="font-medium text-gray-800">
                            {order.seller?.businessName ||
                              order.seller?.name ||
                              "Unknown Seller"}
                          </p>

                          <p className="mt-1 text-xs text-gray-500">
                            {order.seller?.email || "N/A"}
                          </p>
                        </td>

                        <td className="whitespace-nowrap px-5 py-5 font-bold text-[#075e46]">
                          {formatPrice(order.amount ?? order.totalAmount)}
                        </td>

                        <td className="px-5 py-5">
                          <StatusBadge status={order.paymentStatus} />
                        </td>

                        <td className="px-5 py-5">
                          <StatusBadge status={order.status} />
                        </td>

                        <td className="px-5 py-5">
                          <StatusBadge status={order.refundStatus} />
                        </td>

                        <td className="whitespace-nowrap px-5 py-5 text-xs text-gray-500">
                          {formatDate(order.createdAt)}
                        </td>

                        <td className="px-5 py-5">
                          <button
                            type="button"
                            onClick={() => void openOrderDetails(order)}
                            className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-emerald-50 px-3 py-2.5 text-sm font-semibold text-[#075e46] transition hover:bg-emerald-100"
                          >
                            <Eye size={17} />
                            Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-gray-200 lg:hidden">
                {orders.map((order) => (
                  <article key={order._id} className="space-y-4 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-[#103f32]">
                          #{order._id.slice(-8).toUpperCase()}
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                          {formatDate(order.createdAt)}
                        </p>
                      </div>

                      <StatusBadge status={order.status} />
                    </div>

                    <div className="flex items-center gap-3">
                      <ProductImage listing={order.listing} />

                      <div className="min-w-0">
                        <p className="line-clamp-2 text-sm font-semibold text-gray-800">
                          {order.listing?.title || "Listing unavailable"}
                        </p>

                        <p className="mt-1 text-lg font-bold text-[#075e46]">
                          {formatPrice(order.amount ?? order.totalAmount)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 rounded-xl bg-gray-50 p-4">
                      <DetailField
                        label="Buyer"
                        value={order.buyer?.name || "Unknown"}
                      />

                      <DetailField
                        label="Seller"
                        value={
                          order.seller?.businessName ||
                          order.seller?.name ||
                          "Unknown"
                        }
                      />

                      <DetailField
                        label="Payment"
                        value={<StatusBadge status={order.paymentStatus} />}
                      />

                      <DetailField
                        label="Refund"
                        value={<StatusBadge status={order.refundStatus} />}
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => void openOrderDetails(order)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-50 py-3 text-sm font-semibold text-[#075e46] transition hover:bg-emerald-100"
                    >
                      <Eye size={18} />
                      View Details
                    </button>
                  </article>
                ))}
              </div>
            </>
          )}

          <footer className="flex flex-col items-center justify-between gap-4 border-t border-gray-200 bg-white px-5 py-5 sm:flex-row sm:px-6">
            <p className="text-sm text-gray-500">
              Showing{" "}
              <span className="font-semibold text-gray-800">{firstItem}</span>{" "}
              to <span className="font-semibold text-gray-800">{lastItem}</span>{" "}
              of <span className="font-semibold text-gray-800">{total}</span>{" "}
              orders
            </p>

            <div className="flex items-center gap-2 sm:gap-3">
              <button
                type="button"
                disabled={page <= 1 || loading || refreshing}
                onClick={() => setPage((previous) => Math.max(1, previous - 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <span className="rounded-xl bg-[#075e46] px-3 py-2.5 text-sm font-semibold text-white">
                {page} / {currentPageTotal}
              </span>

              <button
                type="button"
                disabled={page >= currentPageTotal || loading || refreshing}
                onClick={() =>
                  setPage((previous) =>
                    Math.min(currentPageTotal, previous + 1),
                  )
                }
                className="inline-flex items-center gap-1 rounded-xl border border-gray-200 px-3 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </footer>
        </section>
      </div>

      {selectedOrder && (
        <OrderDetailsModal
          key={selectedOrder._id}
          order={selectedOrder}
          loading={detailLoading}
          error={detailError}
          onClose={closeOrderDetails}
          onRetry={() => void openOrderDetails(selectedOrder)}
          onUpdated={handleRefundUpdated}
        />
      )}
    </main>
  );
}

export default function AdminOrdersPage() {
  return (
    <RoleGuard requiredRole="admin">
      <AdminOrdersContent />
    </RoleGuard>
  );
}
