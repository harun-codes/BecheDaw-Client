"use client";

import {
  Suspense,
  useState
} from "react";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { apiRequest } from "@/lib/api-client";

type CancelResponse = {
  success: boolean;
  message?: string;
  listingId?: string;
};

function PaymentCancelContent() {
  const searchParams = useSearchParams();

  const orderId = searchParams.get("order_id");

  const [loading, setLoading] = useState(false);

  const [cancelled, setCancelled] = useState(false);

  const [listingId, setListingId] = useState("");

  const [error, setError] = useState("");

  async function handleCancel() {
    if (!orderId || loading || cancelled) return;

    try {
      setLoading(true);
      setError("");

      const response =
        await apiRequest<CancelResponse>(
          "/payments/cancel-checkout",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify({
              orderId
            })
          }
        );

      if (!response.success) {
        throw new Error(
          response.message ||
            "Unable to cancel checkout."
        );
      }

      setCancelled(true);
      setListingId(response.listingId || "");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to cancel checkout."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-[#f7faf8] px-4 py-16">
      <div className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-7 text-center shadow-lg sm:p-10">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-rose-50">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-12 w-12 text-rose-500"
          >
            <circle cx="12" cy="12" r="9" />

            <path d="m9 9 6 6M15 9l-6 6" />
          </svg>
        </div>

        <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-900">
          {cancelled
            ? "Checkout Cancelled"
            : "Checkout Interrupted"}
        </h1>

        <p className="mt-3 text-sm leading-7 text-slate-500">
          {cancelled
            ? "Your pending checkout has been cancelled. You can start a new checkout whenever you are ready."
            : "You have returned from Stripe Checkout. Confirm cancellation to release your pending reservation."}
        </p>

        {orderId && (
          <div className="mt-6 rounded-xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500">
              Order ID
            </p>

            <p className="mt-2 break-all text-sm font-semibold text-slate-800">
              {orderId}
            </p>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
          >
            {error}
          </div>
        )}

        {!orderId && (
          <p className="mt-5 text-sm text-rose-600">
            The checkout order ID is missing.
          </p>
        )}

        <div className="mt-7 flex flex-col gap-3">
          {!cancelled && orderId && (
            <button
              type="button"
              disabled={loading}
              onClick={handleCancel}
              className="rounded-xl bg-rose-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
            >
              {loading
                ? "Cancelling..."
                : "Confirm Cancellation"}
            </button>
          )}

          {cancelled && listingId && (
            <Link
              href={`/checkout/${listingId}`}
              className="rounded-xl bg-[#075e46] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#064936]"
            >
              Try Payment Again
            </Link>
          )}

          <Link
            href="/listings"
            className="rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-[#075e46] hover:text-[#075e46]"
          >
            Continue Shopping
          </Link>

          <Link
            href="/"
            className="mt-2 text-sm font-semibold text-[#075e46] hover:underline"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-100 border-t-[#075e46]" />
        </div>
      }
    >
      <PaymentCancelContent />
    </Suspense>
  );
}