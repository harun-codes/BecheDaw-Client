
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api-client";

import {
  type Order,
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

type OrderResponse = {
  success: boolean;
  order: Order;
};

type ActionResponse = {
  success: boolean;
  message?: string;
};

function OrderDetails({ id }: { id: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const [requestKey, setRequestKey] = useState(0);
  const [panel, setPanel] = useState<"delivery" | "review" | "refund" | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reason, setReason] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadOrder() {
      try {
        const result = await apiRequest<OrderResponse>(
          `/buyer/orders/${id}`,
          { signal: controller.signal }
        );

        if (controller.signal.aborted) return;

        if (!result.success || !result.order) {
          throw new Error("Order not found");
        }

        setOrder(result.order);
        setError("");
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to retrieve order"
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadOrder();

    return () => controller.abort();
  }, [id, requestKey]);

  function refresh() {
    setLoading(true);
    setError("");
    setRequestKey((value) => value + 1);
  }

  function openPanel(value: typeof panel) {
    setPanel(value);
    setActionError("");
    setFeedback("");
  }

  async function performAction(
    path: string,
    method: string,
    body?: Record<string, unknown>
  ) {
    setBusy(true);
    setActionError("");
    setFeedback("");

    try {
      const result = await apiRequest<ActionResponse>(path, {
        method,
        ...(body ? { body: JSON.stringify(body) } : {})
      });

      if (!result.success) {
        throw new Error(result.message || "Unable to complete action");
      }

      setFeedback(result.message || "Action completed successfully");
      setPanel(null);
      setComment("");
      setReason("");
      refresh();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setBusy(false);
    }
  }

  function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    void performAction(
      `/buyer/orders/${id}/review`,
      "POST",
      { rating, comment: comment.trim() }
    );
  }

  function submitRefund(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    void performAction(
      `/orders/${id}/refund-request`,
      "POST",
      { reason: reason.trim() }
    );
  }

  function downloadReceipt() {
    if (!order || order.paymentStatus !== "paid") return;

    const receipt = [
      "BECHEDAW.COM",
      "Paid Order Receipt",
      "",
      `Order ID: ${order._id}`,
      `Product: ${order.listingTitle || order.listing?.title || "Marketplace Product"}`,
      `Seller: ${order.seller?.businessName || order.seller?.name || "Community Seller"}`,
      `Amount: ${money(order.amount ?? order.totalAmount)}`,
      `Payment Status: ${order.paymentStatus}`,
      `Order Status: ${order.status}`,
      `Order Date: ${formatDate(order.createdAt)}`,
      "",
      "Generated from the marketplace order record."
    ].join("\n");

    const url = URL.createObjectURL(
      new Blob([receipt], { type: "text/plain;charset=utf-8" })
    );

    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = `Bechedaw-Receipt-${order._id}.txt`;

    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  if (loading) return <LoadingState />;

  if (error || !order) {
    return (
      <ErrorState
        message={error || "Order not found"}
        retry={refresh}
      />
    );
  }

  const title =
    order.listingTitle ||
    order.listing?.title ||
    "Marketplace Product";

  const activeRefund = ["pending", "approved"].includes(
    order.refundStatus || ""
  );

  const paid = order.paymentStatus === "paid";

  const canDeliver =
    paid && order.status === "shipped" && !activeRefund;

  const canReview =
    paid &&
    order.status === "delivered" &&
    !order.hasReview &&
    !activeRefund;

  const canRefund =
    paid &&
    !["cancelled", "refunded"].includes(order.status) &&
    !activeRefund;

  const flow = ["pending", "confirmed", "shipped", "delivered"];

  const stage = flow.indexOf(order.status);

  const terminal = ["cancelled", "refunded"].includes(order.status);

  const timeline = [
    {
      status: "pending",
      label: "Order Placed",
      date: order.createdAt
    },
    {
      status: "confirmed",
      label: "Order Confirmed",
      date: order.confirmedAt
    },
    {
      status: "shipped",
      label: "Product Shipped",
      date: order.shippedAt
    },
    {
      status: "delivered",
      label: "Product Delivered",
      date: order.deliveredAt
    }
  ];

  const address =
    typeof order.shippingAddress === "string"
      ? order.shippingAddress
      : order.shippingAddress
        ? Object.values(order.shippingAddress)
            .filter((value) => typeof value === "string")
            .join(", ")
        : "Shipping address not available";

  return (
    <div className="space-y-6">

      <Link
        href="/dashboard/user/orders"
        className="inline-flex text-sm font-bold text-[#075e46] hover:underline"
      >
        ← Back to My Orders
      </Link>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">

          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#075e46]">
              Purchase Information
            </p>

            <h2 className="mt-3 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Order Details
            </h2>

            <p className="mt-2 break-all text-sm text-slate-500">
              #{order._id}
            </p>
          </div>

          <StatusBadge status={order.status} />
        </div>
      </section>

      {feedback && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
          {feedback}
        </div>
      )}

      <div className="grid items-start gap-6 xl:grid-cols-[1.15fr_0.85fr]">

        <div className="space-y-6">

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-extrabold text-slate-900">
              Purchased Product
            </h3>

            <div className="mt-5 flex items-center gap-4">
              <ProductImage
                listing={order.listing}
                className="h-24 w-24 shrink-0 sm:h-32 sm:w-32"
              />

              <div className="min-w-0">
                <h4 className="font-bold text-slate-900">
                  {title}
                </h4>

                <p className="mt-2 text-xl font-extrabold text-[#075e46]">
                  {money(order.amount ?? order.totalAmount)}
                </p>

                {order.listing?.status &&
                  ["active", "approved"].includes(order.listing.status) &&
                  !order.listing.adminRemoved && (
                    <Link
                      href={`/listings/${order.listingId}`}
                      className="mt-3 inline-block text-sm font-semibold text-[#075e46] hover:underline"
                    >
                      View Listing →
                    </Link>
                  )}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-extrabold text-slate-900">
              Order Timeline
            </h3>

            <div className="mt-6 space-y-6">
              {timeline.map((item, index) => {
                const complete = Boolean(item.date) ||
                  (!terminal && stage >= index);

                return (
                  <div key={item.status} className="flex items-center gap-4">
                    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                      complete
                        ? "bg-[#075e46] text-white"
                        : "bg-slate-100 text-slate-500"
                    }`}>
                      {complete ? "✓" : index + 1}
                    </span>

                    <div>
                      <p className="font-semibold text-slate-900">
                        {item.label}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        {item.date
                          ? formatDate(item.date)
                          : complete
                            ? "Completed"
                            : terminal
                              ? "Not recorded"
                              : "Not yet completed"}
                      </p>
                    </div>
                  </div>
                );
              })}

              {terminal && (
                <div className="border-t border-slate-100 pt-4">
                  <StatusBadge status={order.status} />
                </div>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-extrabold text-slate-900">
              Shipping Information
            </h3>

            <p className="mt-4 break-words text-sm leading-7 text-slate-600">
              {address}
            </p>
          </section>
        </div>

        <div className="space-y-6">

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-extrabold text-slate-900">
              Payment Summary
            </h3>

            <div className="mt-5 rounded-xl bg-[#e8fff2] p-5">
              <p className="text-xs font-semibold text-slate-600">
                Total Amount
              </p>

              <p className="mt-2 text-2xl font-extrabold text-[#075e46]">
                {money(order.amount ?? order.totalAmount)}
              </p>
            </div>

            <div className="mt-5 flex items-center justify-between gap-3">
              <span className="text-sm text-slate-600">
                Payment Status
              </span>

              <StatusBadge status={order.paymentStatus} />
            </div>

            {paid && (
              <button
                type="button"
                onClick={downloadReceipt}
                className={`${secondaryButton} mt-5 w-full`}
              >
                Download Receipt
              </button>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-extrabold text-slate-900">
              Seller Information
            </h3>

            <div className="mt-5 flex items-center gap-3">
              {(order.seller?.profileImage || order.seller?.image) ? (
                <img
                  src={order.seller.profileImage || order.seller.image}
                  alt="Seller"
                  className="h-12 w-12 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#e8fff2] font-bold text-[#075e46]">
                  S
                </span>
              )}

              <p className="font-bold text-slate-900">
                {order.seller?.businessName ||
                  order.seller?.name ||
                  "Community Seller"}
              </p>
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-extrabold text-slate-900">
              Order Actions
            </h3>

            {canDeliver && (
              <button
                type="button"
                onClick={() => openPanel("delivery")}
                className={`${primaryButton} w-full`}
              >
                Mark as Delivered
              </button>
            )}

            {canReview && (
              <button
                type="button"
                onClick={() => openPanel("review")}
                className={`${primaryButton} w-full`}
              >
                Leave a Review
              </button>
            )}

            {order.hasReview && (
              <p className="rounded-xl bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
                You have already reviewed this order.
              </p>
            )}

            {canRefund && (
              <button
                type="button"
                onClick={() => openPanel("refund")}
                className={`${secondaryButton} w-full`}
              >
                Request Refund
              </button>
            )}

            {order.refundStatus && (
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-sm font-semibold text-slate-700">
                  Refund Status
                </p>

                <div className="mt-2">
                  <StatusBadge status={order.refundStatus} />
                </div>

                {order.refundReason && (
                  <p className="mt-3 break-words text-sm text-slate-600">
                    {order.refundReason}
                  </p>
                )}
              </div>
            )}

            {!canDeliver && !canReview && !canRefund && !order.hasReview && (
              <p className="text-sm leading-6 text-slate-500">
                No additional actions are available for this order.
              </p>
            )}

            {panel === "delivery" && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <h4 className="font-bold text-slate-900">
                  Confirm Delivery
                </h4>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Confirm only if you have received the product.
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    disabled={busy}
                    onClick={() => void performAction(
                      `/buyer/orders/${id}/delivered`,
                      "PATCH"
                    )}
                    className={primaryButton}
                  >
                    {busy ? "Confirming..." : "Confirm"}
                  </button>

                  <button
                    disabled={busy}
                    onClick={() => setPanel(null)}
                    className={secondaryButton}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {panel === "review" && (
              <form onSubmit={submitReview} className="space-y-4 rounded-xl border border-slate-200 p-4">
                <h4 className="font-bold text-slate-900">
                  Rate Your Purchase
                </h4>

                <div className="flex flex-wrap gap-1">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      aria-label={`${value} stars`}
                      aria-pressed={rating === value}
                      onClick={() => setRating(value)}
                      className={`text-3xl ${
                        value <= rating
                          ? "text-amber-500"
                          : "text-slate-300"
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>

                <textarea
                  required
                  minLength={5}
                  maxLength={1000}
                  rows={4}
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Share your experience..."
                  className={fieldClass}
                />

                <div className="flex flex-wrap gap-2">
                  <button
                    disabled={busy}
                    className={primaryButton}
                    type="submit"
                  >
                    {busy ? "Submitting..." : "Submit Review"}
                  </button>

                  <button
                    disabled={busy}
                    type="button"
                    onClick={() => setPanel(null)}
                    className={secondaryButton}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {panel === "refund" && (
              <form onSubmit={submitRefund} className="space-y-4 rounded-xl border border-slate-200 p-4">
                <h4 className="font-bold text-slate-900">
                  Request Refund
                </h4>

                <p className="text-xs leading-6 text-slate-600">
                  Your request will be reviewed by an administrator.
                  Submitting a request does not automatically return money.
                </p>

                <textarea
                  required
                  minLength={10}
                  maxLength={1000}
                  rows={4}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  placeholder="Explain your refund reason..."
                  className={fieldClass}
                />

                <div className="flex flex-wrap gap-2">
                  <button
                    disabled={busy}
                    type="submit"
                    className={primaryButton}
                  >
                    {busy ? "Submitting..." : "Submit Request"}
                  </button>

                  <button
                    disabled={busy}
                    type="button"
                    onClick={() => setPanel(null)}
                    className={secondaryButton}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {actionError && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {actionError}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default function OrderDetailsPage() {
  const { id } = useParams<{ id: string }>();

  return <OrderDetails key={id} id={id} />;
}
