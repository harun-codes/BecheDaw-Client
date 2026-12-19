"use client";

import {
  Suspense,
  useEffect,
  useState
} from "react";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { apiRequest } from "@/lib/api-client";

type PaymentOrder = {
  _id: string;
  listingTitle?: string;
  amount: number;
  transactionId: string;
  paymentStatus: string;
  status: string;
  paymentMethod: string;
  currency: string;
  paidAt?: string;
};

type VerificationResponse = {
  success: boolean;
  verified?: boolean;
  message?: string;
  order?: PaymentOrder;
  role?: string;
};

function PaymentLoading() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#f7faf8] px-4">
      <div className="text-center">
        <div className="mx-auto h-14 w-14 animate-spin rounded-full border-4 border-emerald-100 border-t-[#075e46]" />

        <h2 className="mt-6 text-xl font-bold text-slate-900">
          Verifying Payment
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Please wait while we confirm your transaction.
        </p>
      </div>
    </main>
  );
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();

  const sessionId = searchParams.get("session_id");

  const [order, setOrder] =
    useState<PaymentOrder | null>(null);

  const [role, setRole] = useState("user");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function verifyPayment() {
      try {
        if (!sessionId) {
          throw new Error(
            "Payment session ID is missing."
          );
        }

        const response =
          await apiRequest<VerificationResponse>(
            "/payments/verify",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json"
              },
              body: JSON.stringify({
                sessionId
              })
            }
          );

        if (
          !response.success ||
          !response.verified ||
          !response.order
        ) {
          throw new Error(
            response.message ||
              "Payment verification is pending."
          );
        }

        if (active) {
          setOrder(response.order);
          setRole(response.role || "user");
          setError("");
        }
      } catch (error) {
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to verify payment."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    verifyPayment();

    return () => {
      active = false;
    };
  }, [sessionId, requestKey]);

  if (loading) return <PaymentLoading />;

  if (error || !order) {
    return (
      <main className="flex min-h-[75vh] items-center justify-center bg-[#f7faf8] px-4 py-16">
        <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-50 text-3xl font-bold text-amber-600">
            !
          </div>

          <h1 className="mt-6 text-2xl font-bold text-slate-900">
            Payment Verification Pending
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            {error}
          </p>

          <p className="mt-3 text-sm text-slate-500">
            Please check your order history before
            attempting another payment.
          </p>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setRequestKey((previous) => previous + 1);
            }}
            className="mt-6 rounded-xl bg-[#075e46] px-6 py-3 text-sm font-semibold text-white hover:bg-[#064936]"
          >
            Verify Again
          </button>
        </div>
      </main>
    );
  }

  const orderUrl =
    role === "seller"
      ? `/dashboard/seller/purchases/${order._id}`
      : `/dashboard/user/orders/${order._id}`;

  const amount = new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
    minimumFractionDigits: 0
  }).format(order.amount);

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-[#f7faf8] px-4 py-16">
      <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
        <div className="relative overflow-hidden bg-gradient-to-br from-[#064936] via-[#075e46] to-[#0d8060] px-6 py-10 text-center text-white">
          <div className="absolute -top-24 -right-16 h-72 w-72 rounded-full border border-white/10" />

          <div className="absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-white/5" />

          <div className="relative">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-white shadow-lg">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-12 w-12 text-[#075e46]"
              >
                <path d="m5 12 4 4L19 6" />
              </svg>
            </div>

            <h1 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">
              Payment Successful!
            </h1>

            <p className="mt-3 text-sm leading-6 text-emerald-100">
              Thank you for shopping with Bechedaw.
              Your payment has been verified.
            </p>

            <p className="mt-5 text-3xl font-bold">
              {amount}
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8">
          <h2 className="text-lg font-bold text-slate-900">
            Transaction Details
          </h2>

          <div className="mt-5 space-y-5 rounded-2xl border border-slate-100 bg-slate-50 p-5">
            {[
              {
                label: "Product",
                value:
                  order.listingTitle ||
                  "Marketplace Product"
              },
              {
                label: "Order ID",
                value: order._id
              },
              {
                label: "Transaction ID",
                value: order.transactionId
              },
              {
                label: "Payment Method",
                value: "Stripe"
              },
              {
                label: "Order Status",
                value: order.status.toUpperCase()
              },
              {
                label: "Payment Date",
                value: order.paidAt
                  ? new Date(order.paidAt).toLocaleString(
                      "en-GB"
                    )
                  : "Not available"
              }
            ].map((item) => (
              <div
                key={item.label}
                className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-5"
              >
                <span className="shrink-0 text-sm text-slate-500">
                  {item.label}
                </span>

                <span className="break-all text-sm font-semibold text-slate-800 sm:text-right">
                  {item.value}
                </span>
              </div>
            ))}

            <div className="flex items-center justify-between border-t border-slate-200 pt-5">
              <span className="text-sm text-slate-500">
                Payment Status
              </span>

              <span className="rounded-full bg-emerald-100 px-4 py-1.5 text-xs font-bold text-emerald-700">
                PAID
              </span>
            </div>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <Link
              href={orderUrl}
              className="flex items-center justify-center rounded-xl bg-[#075e46] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#064936]"
            >
              View Order Details
            </Link>

            <Link
              href="/listings"
              className="flex items-center justify-center rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-[#075e46] hover:text-[#075e46]"
            >
              Continue Shopping
            </Link>
          </div>

          <p className="mt-6 text-center text-xs text-slate-400">
            Payment processed through Stripe
          </p>
        </div>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PaymentLoading />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}