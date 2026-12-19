"use client";

import {
  useEffect,
  useState,
  type FormEvent
} from "react";

import Link from "next/link";
import { useParams } from "next/navigation";
import { apiRequest } from "@/lib/api-client";

type ListingImage = string | { url?: string };

type ShippingAddress = {
  name?: string;
  fullName?: string;
  recipientName?: string;
  phone?: string;
  phoneNumber?: string;
  address?: string;
  street?: string;
  addressLine?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  district?: string;
  division?: string;
  area?: string;
  postalCode?: string;
  zipCode?: string;
  country?: string;
};

type Order = {
  _id: string;
  listingId?: string;
  listingTitle?: string;
  sellerId?: string;
  amount?: number | string;
  totalAmount?: number | string;
  status?: string;
  paymentStatus?: string;
  paymentMethod?: string;
  shippingAddress?: ShippingAddress | string;
  createdAt?: string;
  updatedAt?: string;
  confirmedAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
  refundedAt?: string;
  refundStatus?: string;
  refundReason?: string;
  refundRequestedAt?: string;
  refundReviewedAt?: string;
  hasReview?: boolean;
  listing?: {
    _id?: string;
    title?: string;
    images?: ListingImage[];
    price?: number | string;
    condition?: string;
    location?: string;
    status?: string;
    adminRemoved?: boolean;
  };
  seller?: {
    _id?: string;
    name?: string;
    businessName?: string;
    image?: string;
    profileImage?: string;
  };
};

type OrderResponse = {
  success: boolean;
  message?: string;
  order?: Order;
};

type ActionResponse = {
  success: boolean;
  message?: string;
  order?: Order;
};

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#075e46] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#064936] disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#075e46] hover:text-[#075e46] disabled:cursor-not-allowed disabled:opacity-50";

const cardClass =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6";

const textareaClass =
  "w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#075e46] focus:ring-4 focus:ring-emerald-50";

function formatMoney(value?: string | number) {
  if (value == null || value === "") {
    return "Not available";
  }

  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "Not available";
  }

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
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

function getStatusClass(status?: string) {
  switch (status?.toLowerCase()) {
    case "paid":
    case "delivered":
    case "completed":
    case "successful":
      return "bg-emerald-50 text-emerald-700 ring-emerald-200";

    case "pending":
    case "unpaid":
    case "processing":
    case "requested":
      return "bg-amber-50 text-amber-700 ring-amber-200";

    case "confirmed":
    case "shipped":
    case "approved":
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

function DetailItem({
  label,
  value
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-slate-500">
        {label}
      </p>

      <p className="mt-1.5 break-words whitespace-pre-wrap text-sm font-semibold leading-6 text-slate-800">
        {value || "Not available"}
      </p>
    </div>
  );
}

function getImage(order: Order) {
  const image = order.listing?.images?.[0];

  return typeof image === "string"
    ? image
    : image?.url || "";
}

function getProductTitle(order: Order) {
  return (
    order.listingTitle ||
    order.listing?.title ||
    "Marketplace Product"
  );
}

function getShippingInfo(
  shippingAddress?: ShippingAddress | string
) {
  if (typeof shippingAddress === "string") {
    return {
      name: "",
      phone: "",
      address: shippingAddress
    };
  }

  if (!shippingAddress) {
    return {
      name: "",
      phone: "",
      address: ""
    };
  }

  const address = [
    shippingAddress.address ||
      shippingAddress.addressLine ||
      shippingAddress.addressLine1 ||
      shippingAddress.street,
    shippingAddress.addressLine2,
    shippingAddress.area,
    shippingAddress.city,
    shippingAddress.district,
    shippingAddress.division,
    shippingAddress.postalCode ||
      shippingAddress.zipCode,
    shippingAddress.country
  ].filter(Boolean);

  return {
    name:
      shippingAddress.fullName ||
      shippingAddress.name ||
      shippingAddress.recipientName ||
      "",
    phone:
      shippingAddress.phone ||
      shippingAddress.phoneNumber ||
      "",
    address: Array.from(new Set(address)).join(", ")
  };
}

function LoadingSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-8 w-48 rounded-xl bg-slate-200" />

      <div className="h-24 rounded-2xl bg-slate-200" />

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <div className="h-56 rounded-2xl bg-slate-200" />

          <div className="h-72 rounded-2xl bg-slate-200" />

          <div className="h-44 rounded-2xl bg-slate-200" />
        </div>

        <div className="space-y-6">
          <div className="h-72 rounded-2xl bg-slate-200" />

          <div className="h-48 rounded-2xl bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

function OrderTimeline({ order }: { order: Order }) {
  const steps = [
    {
      status: "pending",
      title: "Order Placed",
      description: "Your order has been received.",
      date: order.createdAt
    },
    {
      status: "confirmed",
      title: "Order Confirmed",
      description: "The seller has confirmed your order.",
      date: order.confirmedAt
    },
    {
      status: "shipped",
      title: "Order Shipped",
      description: "Your product is on its way.",
      date: order.shippedAt
    },
    {
      status: "delivered",
      title: "Delivered",
      description: "Your product has been received.",
      date: order.deliveredAt
    }
  ];

  const currentIndex = steps.findIndex(
    (step) => step.status === order.status
  );

  const closed = [
    "cancelled",
    "canceled",
    "refunded"
  ].includes(order.status || "");

  return (
    <section className={cardClass}>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-900">
          Order Tracking
        </h2>

        <StatusBadge status={order.status} />
      </div>

      {closed && (
        <div className="mb-6 rounded-xl border border-rose-100 bg-rose-50 p-4">
          <p className="font-semibold text-rose-700">
            Order {formatLabel(order.status)}
          </p>

          <p className="mt-1 text-sm text-rose-600">
            {formatDate(
              order.refundedAt || order.cancelledAt
            )}
          </p>
        </div>
      )}

      {steps.map((step, index) => {
        const completed =
          index <= currentIndex || Boolean(step.date);

        const current =
          index === currentIndex && !closed;

        return (
          <div
            key={step.status}
            className="relative flex gap-4"
          >
            {index < steps.length - 1 && (
              <div
                className={`absolute top-9 bottom-0 left-[17px] w-0.5 ${
                  index < currentIndex ||
                  Boolean(steps[index + 1].date)
                    ? "bg-[#075e46]"
                    : "bg-slate-200"
                }`}
              />
            )}

            <div
              className={`relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                completed
                  ? "bg-[#075e46] text-white"
                  : "bg-slate-100 text-slate-400"
              } ${
                current ? "ring-4 ring-emerald-100" : ""
              }`}
            >
              {completed ? (
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <path d="m5 12 4 4L19 6" />
                </svg>
              ) : (
                <span className="text-sm font-bold">
                  {index + 1}
                </span>
              )}
            </div>

            <div
              className={`min-w-0 flex-1 ${
                index < steps.length - 1 ? "pb-8" : ""
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3
                  className={`text-sm font-bold ${
                    completed
                      ? "text-slate-900"
                      : "text-slate-400"
                  }`}
                >
                  {step.title}
                </h3>

                {step.date && (
                  <span className="text-xs text-slate-500">
                    {formatDate(step.date)}
                  </span>
                )}
              </div>

              <p className="mt-1 text-sm text-slate-500">
                {completed
                  ? step.description
                  : closed
                    ? "Not completed"
                    : "Awaiting update"}
              </p>
            </div>
          </div>
        );
      })}
    </section>
  );
}

function StarRating({
  rating,
  setRating,
  disabled
}: {
  rating: number;
  setRating: (value: number) => void;
  disabled: boolean;
}) {
  const [hoverRating, setHoverRating] = useState(0);

  const labels = [
    "Select a rating",
    "Poor",
    "Fair",
    "Good",
    "Very Good",
    "Excellent"
  ];

  return (
    <div>
      <div
        className="flex items-center gap-2"
        onMouseLeave={() => setHoverRating(0)}
      >
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            disabled={disabled}
            aria-label={`Rate ${star} out of 5`}
            aria-pressed={rating === star}
            onClick={() => setRating(star)}
            onMouseEnter={() => setHoverRating(star)}
            className="rounded-lg transition hover:scale-110 focus-visible:outline-2 focus-visible:outline-[#075e46]"
          >
            <svg
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
              className={`h-8 w-8 sm:h-9 sm:w-9 ${
                star <= (hoverRating || rating)
                  ? "fill-amber-400 text-amber-400"
                  : "fill-slate-100 text-slate-300"
              }`}
            >
              <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z" />
            </svg>
          </button>
        ))}
      </div>

      <p className="mt-2 text-sm font-medium text-slate-500">
        {labels[hoverRating || rating]}
      </p>
    </div>
  );
}

function RefundInformation({ order }: { order: Order }) {
  const status = (
    order.refundStatus || "none"
  ).toLowerCase();

  const messages: Record<
    string,
    {
      title: string;
      description: string;
      color: string;
    }
  > = {
    pending: {
      title: "Refund Under Review",
      description:
        "Your refund request has been submitted and is awaiting admin review.",
      color:
        "border-amber-200 bg-amber-50 text-amber-800"
    },
    approved: {
      title: "Refund Approved",
      description:
        "Your refund request has been approved. Payment processing is awaiting completion.",
      color:
        "border-blue-200 bg-blue-50 text-blue-800"
    },
    rejected: {
      title: "Refund Request Rejected",
      description:
        "Your request was rejected. You may submit another request with additional information.",
      color:
        "border-rose-200 bg-rose-50 text-rose-800"
    },
    completed: {
      title: "Refund Completed",
      description:
        "Your refund has been processed successfully.",
      color:
        "border-emerald-200 bg-emerald-50 text-emerald-800"
    },
    refunded: {
      title: "Payment Refunded",
      description:
        "Your payment has been refunded successfully.",
      color:
        "border-emerald-200 bg-emerald-50 text-emerald-800"
    }
  };

  if (status === "none") return null;

  const information = messages[status];

  return (
    <section className={cardClass}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-slate-900">
          Refund Information
        </h2>

        <StatusBadge status={status} />
      </div>

      {information && (
        <div
          className={`mt-5 rounded-xl border p-4 ${information.color}`}
        >
          <h3 className="text-sm font-bold">
            {information.title}
          </h3>

          <p className="mt-2 text-sm leading-6">
            {information.description}
          </p>
        </div>
      )}

      <div className="mt-5 space-y-4">
        {order.refundReason && (
          <DetailItem
            label="Refund Reason"
            value={order.refundReason}
          />
        )}

        {order.refundRequestedAt && (
          <DetailItem
            label="Requested On"
            value={formatDate(order.refundRequestedAt)}
          />
        )}

        {order.refundReviewedAt && (
          <DetailItem
            label="Reviewed On"
            value={formatDate(order.refundReviewedAt)}
          />
        )}

        {order.refundedAt && (
          <DetailItem
            label="Refunded On"
            value={formatDate(order.refundedAt)}
          />
        )}
      </div>

      {status === "rejected" && (
        <Link
          href="/contact"
          className="mt-5 inline-flex text-sm font-semibold text-[#075e46] hover:underline"
        >
          Contact Support →
        </Link>
      )}
    </section>
  );
}

function PurchaseDetails({ id }: { id: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [requestKey, setRequestKey] = useState(0);

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [delivering, setDelivering] = useState(false);

  const [showConfirmation, setShowConfirmation] =
    useState(false);

  const [imageFailed, setImageFailed] = useState(false);

  const [showRefundForm, setShowRefundForm] =
    useState(false);

  const [refundReason, setRefundReason] = useState("");

  const [requestingRefund, setRequestingRefund] =
    useState(false);

  const [refundError, setRefundError] = useState("");

  const busy =
    submitting || delivering || requestingRefund;

  useEffect(() => {
    let active = true;

    async function loadOrder() {
      try {
        const response = await apiRequest<OrderResponse>(
          `/seller/orders/${encodeURIComponent(id)}`
        );

        if (!response.success || !response.order) {
          throw new Error(
            response.message || "Unable to retrieve order."
          );
        }

        if (active) {
          setOrder(response.order);
          setError("");
        }
      } catch (error) {
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load purchase details."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadOrder();

    return () => {
      active = false;
    };
  }, [id, requestKey]);

  function refreshOrder() {
    if (busy) return;

    setError("");
    setSuccess("");
    setRefundError("");
    setLoading(true);
    setShowConfirmation(false);
    setRequestKey((previous) => previous + 1);
  }

  async function markAsDelivered() {
    if (busy || !order) return;

    try {
      setDelivering(true);
      setError("");
      setSuccess("");

      const response = await apiRequest<ActionResponse>(
        `/seller/orders/${encodeURIComponent(id)}/delivered`,
        {
          method: "PATCH"
        }
      );

      if (!response.success) {
        throw new Error(
          response.message || "Unable to confirm delivery."
        );
      }

      setShowConfirmation(false);

      setSuccess(
        response.message ||
          "Order marked as delivered successfully."
      );

      setOrder((previous) =>
        previous
          ? {
              ...previous,
              status: "delivered"
            }
          : previous
      );

      setRequestKey((previous) => previous + 1);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to confirm delivery."
      );
    } finally {
      setDelivering(false);
    }
  }

  async function submitReview(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (busy || !order) return;

    const trimmedComment = comment.trim();

    if (rating < 1 || rating > 5) {
      setError("Please select a rating.");
      return;
    }

    if (
      trimmedComment.length < 5 ||
      trimmedComment.length > 1000
    ) {
      setError(
        "Review must contain between 5 and 1000 characters."
      );
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await apiRequest<ActionResponse>(
        `/seller/orders/${encodeURIComponent(id)}/review`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            rating,
            comment: trimmedComment
          })
        }
      );

      if (!response.success) {
        throw new Error(
          response.message || "Unable to submit review."
        );
      }

      setSuccess(
        response.message ||
          "Your review has been submitted."
      );

      setRating(0);
      setComment("");

      setOrder((previous) =>
        previous
          ? {
              ...previous,
              hasReview: true
            }
          : previous
      );

      setRequestKey((previous) => previous + 1);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to submit review."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function submitRefundRequest(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (busy || !order) return;

    const reason = refundReason.trim();

    if (!reason || reason.length > 1000) {
      setRefundError(
        "Please provide a refund reason of up to 1000 characters."
      );
      return;
    }

    try {
      setRequestingRefund(true);
      setRefundError("");
      setError("");
      setSuccess("");

      const response = await apiRequest<ActionResponse>(
        `/orders/${encodeURIComponent(id)}/refund-request`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            refundReason: reason
          })
        }
      );

      if (!response.success) {
        throw new Error(
          response.message ||
            "Unable to submit refund request."
        );
      }

      setOrder((previous) =>
        previous
          ? {
              ...previous,
              refundStatus:
                response.order?.refundStatus || "pending",
              refundReason: reason,
              refundRequestedAt:
                response.order?.refundRequestedAt,
              refundReviewedAt: undefined
            }
          : previous
      );

      setSuccess(
        response.message ||
          "Refund request submitted successfully."
      );

      setRefundReason("");
      setShowRefundForm(false);
      setShowConfirmation(false);

      setRequestKey((previous) => previous + 1);
    } catch (error) {
      setRefundError(
        error instanceof Error
          ? error.message
          : "Unable to submit refund request."
      );
    } finally {
      setRequestingRefund(false);
    }
  }

  function downloadReceipt() {
    if (!order || order.paymentStatus !== "paid") return;

    const receipt = [
      "======================================",
      "             BECHEDAW.COM",
      "          PURCHASE RECEIPT",
      "======================================",
      "",
      `Order ID: ${order._id}`,
      `Order Date: ${formatDate(order.createdAt)}`,
      "",
      "PRODUCT INFORMATION",
      "--------------------------------------",
      `Product: ${getProductTitle(order)}`,
      `Seller: ${
        order.seller?.businessName ||
        order.seller?.name ||
        "Not available"
      }`,
      "",
      "PAYMENT INFORMATION",
      "--------------------------------------",
      `Amount: ${formatMoney(
        order.totalAmount ?? order.amount
      )}`,
      `Payment Status: ${formatLabel(
        order.paymentStatus
      )}`,
      `Payment Method: ${formatLabel(
        order.paymentMethod
      )}`,
      `Order Status: ${formatLabel(order.status)}`,
      `Refund Status: ${formatLabel(
        order.refundStatus || "none"
      )}`,
      "",
      `Generated: ${formatDate(
        new Date().toISOString()
      )}`,
      "",
      "Thank you for shopping with Bechedaw!",
      "======================================"
    ].join("\n");

    const blob = new Blob(["\uFEFF", receipt], {
      type: "text/plain;charset=utf-8"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `Bechedaw-Receipt-${order._id}.txt`;

    document.body.appendChild(link);

    link.click();
    link.remove();

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  }

  if (loading) {
    return <LoadingSkeleton />;
  }

  if (!order) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-3xl font-bold text-rose-600">
          !
        </div>

        <h1 className="mt-5 text-xl font-bold text-slate-900">
          Purchase unavailable
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          {error || "We could not find this purchase."}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={refreshOrder}
            className={secondaryButton}
          >
            Try Again
          </button>

          <Link
            href="/dashboard/seller/purchases"
            className={primaryButton}
          >
            Back to My Purchases
          </Link>
        </div>
      </div>
    );
  }

  const image = getImage(order);

  const shipping = getShippingInfo(
    order.shippingAddress
  );

  const amount = order.totalAmount ?? order.amount;

  const refundStatus = (
    order.refundStatus || "none"
  ).trim().toLowerCase() || "none";

  const hasActiveRefund = [
    "pending",
    "approved",
    "completed",
    "refunded"
  ].includes(refundStatus);

  const canMarkDelivered =
    order.status === "shipped" &&
    order.paymentStatus === "paid" &&
    !hasActiveRefund;

  const canReview =
    order.status === "delivered" &&
    order.paymentStatus === "paid" &&
    !order.hasReview &&
    !hasActiveRefund;

  const canRequestRefund =
    order.paymentStatus === "paid" &&
    !["cancelled", "canceled", "refunded"].includes(
      order.status || ""
    ) &&
    ["none", "rejected"].includes(refundStatus);

  return (
    <div className="min-w-0 space-y-6">
      <Link
        href="/dashboard/seller/purchases"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#075e46] hover:underline"
      >
        ← Back to My Purchases
      </Link>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#075e46]">
            Seller Dashboard
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Purchase Details
          </h1>

          <p className="mt-2 break-all text-sm text-slate-500">
            Order ID: #{order._id}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={refreshOrder}
            disabled={busy}
            className={secondaryButton}
          >
            Refresh
          </button>

          {order.paymentStatus === "paid" && (
            <button
              type="button"
              onClick={downloadReceipt}
              className={primaryButton}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
              >
                <path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5" />
              </svg>

              Download Receipt
            </button>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-4 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700"
        >
          <p>{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
            className="text-xl"
          >
            ×
          </button>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="flex items-center justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700"
        >
          <p>{success}</p>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Dismiss success message"
            className="text-xl"
          >
            ×
          </button>
        </div>
      )}

      <div className="grid min-w-0 gap-6 xl:grid-cols-3">
        <div className="min-w-0 space-y-6 xl:col-span-2">
          <section className={cardClass}>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900">
                Product Information
              </h2>

              <StatusBadge status={order.status} />
            </div>

            <div className="flex flex-col gap-5 sm:flex-row">
              <div className="flex h-52 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-100 sm:h-36 sm:w-40">
                {image && !imageFailed ? (
                  <img
                    src={image}
                    alt={getProductTitle(order)}
                    onError={() => setImageFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="h-12 w-12 text-slate-400"
                  >
                    <rect
                      x="3"
                      y="3"
                      width="18"
                      height="18"
                      rx="3"
                    />

                    <circle cx="8.5" cy="8.5" r="1.5" />

                    <path d="m21 15-5-5L5 21" />
                  </svg>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="break-words text-xl font-bold text-slate-900">
                  {getProductTitle(order)}
                </h3>

                <p className="mt-2 text-2xl font-bold text-[#075e46]">
                  {formatMoney(amount)}
                </p>

                <div className="mt-3 flex flex-wrap gap-2">
                  {order.listing?.condition && (
                    <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      {formatLabel(order.listing.condition)}
                    </span>
                  )}

                  {order.listing?.location && (
                    <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                      {order.listing.location}
                    </span>
                  )}
                </div>

                {order.listing?._id &&
                  !order.listing.adminRemoved && (
                    <Link
                      href={`/listings/${order.listing._id}`}
                      className="mt-4 inline-flex text-sm font-semibold text-[#075e46] hover:underline"
                    >
                      View Product →
                    </Link>
                  )}
              </div>
            </div>
          </section>

          <OrderTimeline order={order} />

          <section className={cardClass}>
            <h2 className="text-lg font-bold text-slate-900">
              Shipping Information
            </h2>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <DetailItem
                label="Recipient Name"
                value={shipping.name}
              />

              <DetailItem
                label="Phone Number"
                value={shipping.phone}
              />

              <div className="sm:col-span-2">
                <DetailItem
                  label="Delivery Address"
                  value={shipping.address}
                />
              </div>
            </div>
          </section>

          {canReview && (
            <section className={cardClass}>
              <h2 className="text-lg font-bold text-slate-900">
                Write a Review
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Share your experience and help other buyers
                make better decisions.
              </p>

              <form
                onSubmit={submitReview}
                className="mt-6 space-y-5"
              >
                <div>
                  <p className="mb-3 text-sm font-semibold text-slate-700">
                    Your Rating
                  </p>

                  <StarRating
                    rating={rating}
                    setRating={setRating}
                    disabled={busy}
                  />
                </div>

                <div>
                  <label
                    htmlFor="review-comment"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Your Review
                  </label>

                  <textarea
                    id="review-comment"
                    rows={5}
                    value={comment}
                    onChange={(event) =>
                      setComment(event.target.value)
                    }
                    disabled={busy}
                    minLength={5}
                    maxLength={1000}
                    required
                    placeholder="Tell us about your buying experience..."
                    className={textareaClass}
                  />

                  <div className="mt-2 flex justify-between text-xs text-slate-500">
                    <span>Minimum 5 characters</span>
                    <span>{comment.length}/1000</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={
                    busy ||
                    rating === 0 ||
                    comment.trim().length < 5
                  }
                  className={primaryButton}
                >
                  {submitting
                    ? "Submitting..."
                    : "Submit Review"}
                </button>
              </form>
            </section>
          )}

          {order.hasReview && (
            <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#075e46] text-white">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    className="h-6 w-6"
                  >
                    <path d="m5 12 4 4L19 6" />
                  </svg>
                </div>

                <div>
                  <h3 className="font-bold text-emerald-900">
                    Review Submitted
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-emerald-700">
                    Thank you for sharing your experience.
                    You have already reviewed this purchase.
                  </p>
                </div>
              </div>
            </section>
          )}

          <RefundInformation order={order} />

          {canRequestRefund && (
            <section className={cardClass}>
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-6 w-6"
                  >
                    <path d="M3 12a9 9 0 1 0 3-6.7" />
                    <path d="M3 3v6h6" />
                    <path d="M12 7v10M15 9h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9" />
                  </svg>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {refundStatus === "rejected"
                      ? "Request Another Review"
                      : "Request a Refund"}
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Purchase Support
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-slate-500">
                {refundStatus === "rejected"
                  ? "Provide additional information about your purchase issue and submit a new refund request."
                  : "If you have an issue with your purchase, submit a refund request for admin review."}
              </p>

              {!showRefundForm ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setShowRefundForm(true);
                    setShowConfirmation(false);
                    setRefundError("");
                    setSuccess("");
                  }}
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-5 py-3 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {refundStatus === "rejected"
                    ? "Resubmit Refund Request"
                    : "Request Refund"}
                </button>
              ) : (
                <form
                  onSubmit={submitRefundRequest}
                  className="mt-6 space-y-5"
                >
                  <div>
                    <label
                      htmlFor="refund-reason"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Reason for Refund
                      <span className="ml-1 text-rose-500">
                        *
                      </span>
                    </label>

                    <textarea
                      id="refund-reason"
                      rows={5}
                      value={refundReason}
                      onChange={(event) => {
                        setRefundReason(event.target.value);
                        setRefundError("");
                      }}
                      disabled={busy}
                      maxLength={1000}
                      required
                      placeholder="Describe the issue with your purchase in detail..."
                      className={textareaClass}
                    />

                    <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-slate-500">
                      <span>
                        Please provide a clear explanation.
                      </span>

                      <span>
                        {refundReason.length}/1000
                      </span>
                    </div>
                  </div>

                  {refundError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
                    >
                      {refundError}
                    </div>
                  )}

                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <h3 className="text-sm font-bold text-amber-800">
                      Before submitting
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-amber-700">
                      Your refund request will be reviewed by
                      an administrator. Approval is subject to
                      review and does not immediately return
                      the payment.
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="submit"
                      disabled={
                        busy ||
                        !refundReason.trim()
                      }
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {requestingRefund && (
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="h-4 w-4 animate-spin"
                        >
                          <circle
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                            className="opacity-25"
                          />

                          <path
                            fill="currentColor"
                            className="opacity-75"
                            d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4Z"
                          />
                        </svg>
                      )}

                      {requestingRefund
                        ? "Submitting..."
                        : "Submit Refund Request"}
                    </button>

                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        setShowRefundForm(false);
                        setRefundReason("");
                        setRefundError("");
                      }}
                      className={secondaryButton}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </section>
          )}
        </div>

        <aside className="min-w-0 space-y-6">
          <section className={cardClass}>
            <h2 className="text-lg font-bold text-slate-900">
              Payment Summary
            </h2>

            <div className="mt-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm text-slate-500">
                  Payment Status
                </span>

                <StatusBadge status={order.paymentStatus} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm text-slate-500">
                  Order Status
                </span>

                <StatusBadge status={order.status} />
              </div>

              {order.paymentMethod && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm text-slate-500">
                    Payment Method
                  </span>

                  <span className="text-sm font-semibold text-slate-800">
                    {formatLabel(order.paymentMethod)}
                  </span>
                </div>
              )}

              {refundStatus !== "none" && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm text-slate-500">
                    Refund Status
                  </span>

                  <StatusBadge status={refundStatus} />
                </div>
              )}

              <div className="border-t border-dashed border-slate-200 pt-5">
                <p className="text-sm text-slate-500">
                  Total Amount
                </p>

                <p className="mt-1 break-words text-3xl font-bold text-[#075e46]">
                  {formatMoney(amount)}
                </p>
              </div>
            </div>

            {canMarkDelivered && (
              <div className="mt-6 border-t border-slate-100 pt-5">
                {!showConfirmation ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setShowConfirmation(true);
                      setShowRefundForm(false);
                    }}
                    className={`${primaryButton} w-full`}
                  >
                    Mark as Delivered
                  </button>
                ) : (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <p className="text-sm font-semibold text-amber-900">
                      Have you received your product?
                    </p>

                    <p className="mt-2 text-xs leading-5 text-amber-700">
                      Confirm only after receiving and
                      checking your product.
                    </p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={markAsDelivered}
                        disabled={busy}
                        className={primaryButton}
                      >
                        {delivering
                          ? "Confirming..."
                          : "Yes, Received"}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmation(false)
                        }
                        disabled={busy}
                        className={secondaryButton}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {order.status === "delivered" && (
              <div className="mt-5 rounded-xl bg-emerald-50 p-4">
                <p className="text-sm font-semibold text-emerald-700">
                  Delivery Completed
                </p>

                <p className="mt-1 text-xs text-emerald-600">
                  {formatDate(order.deliveredAt)}
                </p>
              </div>
            )}
          </section>

          <section className={cardClass}>
            <h2 className="text-lg font-bold text-slate-900">
              Seller Information
            </h2>

            <div className="mt-5 flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#e8fff2] text-xl font-bold text-[#075e46]">
                {(
                  order.seller?.businessName ||
                  order.seller?.name ||
                  "S"
                )
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div className="min-w-0">
                <h3 className="break-words font-bold text-slate-900">
                  {order.seller?.businessName ||
                    order.seller?.name ||
                    "Seller unavailable"}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Marketplace Seller
                </p>
              </div>
            </div>

            {order.seller?.name &&
              order.seller?.businessName && (
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <DetailItem
                    label="Seller Name"
                    value={order.seller.name}
                  />
                </div>
              )}
          </section>

          <section className={cardClass}>
            <h2 className="text-lg font-bold text-slate-900">
              Order Information
            </h2>

            <div className="mt-5 space-y-5">
              <DetailItem
                label="Order ID"
                value={order._id}
              />

              <DetailItem
                label="Order Placed"
                value={formatDate(order.createdAt)}
              />

              <DetailItem
                label="Last Updated"
                value={formatDate(order.updatedAt)}
              />

              {order.shippedAt && (
                <DetailItem
                  label="Shipped On"
                  value={formatDate(order.shippedAt)}
                />
              )}

              {order.deliveredAt && (
                <DetailItem
                  label="Delivered On"
                  value={formatDate(order.deliveredAt)}
                />
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-emerald-100 bg-[#f1faf6] p-5">
            <h3 className="font-bold text-[#075e46]">
              Need Help?
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              If you have any questions about your
              purchase, contact our support team.
            </p>

            <Link
              href="/contact"
              className="mt-4 inline-flex text-sm font-bold text-[#075e46] hover:underline"
            >
              Contact Support →
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}

export default function SellerPurchaseDetailsPage() {
  const { id } = useParams<{ id: string }>();

  return <PurchaseDetails key={id} id={id} />;
}