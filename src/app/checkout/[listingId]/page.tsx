"use client";

import { useEffect, useState, type FormEvent } from "react";

import Link from "next/link";
import { useParams } from "next/navigation";
import { apiRequest } from "@/lib/api-client";

type ListingImage = string | { url?: string };

type CheckoutData = {
  success: boolean;
  message?: string;

  listing: {
    _id: string;
    title: string;
    description?: string;
    images?: ListingImage[];
    condition?: string;
    location?: string;
    price: number;
    status: string;
  };

  buyer: {
    _id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    role: string;
    profileImage?: string;
  };

  seller: {
    _id: string;
    name: string;
    businessName?: string;
    profileImage?: string;
  };

  summary: {
    subtotal: number;
    shippingFee: number;
    totalAmount: number;
    currency: string;
  };

  shippingAddress?: ShippingAddress;
};

type PaymentResponse = {
  success: boolean;
  message?: string;
  checkoutUrl?: string;
  orderId?: string;
  sessionId?: string;
  transactionId?: string;
};

type ShippingAddress = {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  district: string;
  postalCode: string;
};

const emptyAddress: ShippingAddress = {
  fullName: "",
  phone: "",
  address: "",
  city: "",
  district: "",
  postalCode: "",
};

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#075e46] focus:ring-4 focus:ring-emerald-50 disabled:bg-slate-50 disabled:text-slate-500";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

const cardClass =
  "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7";

const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#075e46] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#064936] disabled:cursor-not-allowed disabled:opacity-50";

function formatMoney(value: number) {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

function getImage(images?: ListingImage[]) {
  const image = images?.[0];

  if (typeof image === "string") {
    return image;
  }

  return image?.url || "";
}

function CheckoutSkeleton() {
  return (
    <main className="min-h-screen bg-[#f7faf8] px-4 py-12">
      <div className="mx-auto max-w-6xl animate-pulse space-y-6">
        <div className="h-10 w-56 rounded-xl bg-slate-200" />

        <div className="h-20 rounded-2xl bg-slate-200" />

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="h-40 rounded-2xl bg-slate-200" />

            <div className="h-96 rounded-2xl bg-slate-200" />
          </div>

          <div className="h-[450px] rounded-2xl bg-slate-200" />
        </div>
      </div>
    </main>
  );
}

function CheckoutContent({ listingId }: { listingId: string }) {
  const [checkout, setCheckout] = useState<CheckoutData | null>(null);

  const [form, setForm] = useState<ShippingAddress>(emptyAddress);

  const [loading, setLoading] = useState(true);

  const [submitting, setSubmitting] = useState(false);

  const [paying, setPaying] = useState(false);

  const [error, setError] = useState("");

  const [confirmed, setConfirmed] = useState(false);

  const [imageFailed, setImageFailed] = useState(false);

  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadCheckout() {
      try {
        const response = await apiRequest<CheckoutData>(
          `/checkout/${encodeURIComponent(listingId)}`,
        );

        if (!response.success || !response.listing) {
          throw new Error(response.message || "Unable to load checkout.");
        }

        if (active) {
          setCheckout(response);

          setForm({
            fullName: response.buyer.name || "",
            phone: response.buyer.phone || "",
            address: response.buyer.address || "",
            city: "",
            district: "",
            postalCode: "",
          });

          setError("");
        }
      } catch (error) {
        if (active) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load checkout information.",
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadCheckout();

    return () => {
      active = false;
    };
  }, [listingId, requestKey]);

  function updateField(field: keyof ShippingAddress, value: string) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError("");
    setConfirmed(false);
  }

  function validateAddress() {
    if (form.fullName.trim().length < 2 || form.fullName.trim().length > 100) {
      return "Please enter a valid full name.";
    }

    const phone = form.phone.trim();

    if (
      !/^\+?[0-9\s()-]{7,20}$/.test(phone) ||
      phone.replace(/\D/g, "").length < 7 ||
      phone.replace(/\D/g, "").length > 15
    ) {
      return "Please enter a valid phone number.";
    }

    if (form.address.trim().length < 5 || form.address.trim().length > 500) {
      return "Please enter your complete shipping address.";
    }

    if (form.city.trim().length < 2 || form.city.trim().length > 100) {
      return "Please enter a valid city.";
    }

    if (form.district.trim().length < 2 || form.district.trim().length > 100) {
      return "Please enter a valid district.";
    }

    if (
      form.postalCode.trim() &&
      !/^[0-9]{4,10}$/.test(form.postalCode.trim())
    ) {
      return "Please enter a valid postal code.";
    }

    return "";
  }

  async function handleConfirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting || !checkout) return;

    const validationError = validateAddress();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const response = await apiRequest<CheckoutData>(
        `/checkout/${encodeURIComponent(listingId)}/confirm`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            shippingAddress: {
              fullName: form.fullName.trim(),
              phone: form.phone.trim(),
              address: form.address.trim(),
              city: form.city.trim(),
              district: form.district.trim(),
              postalCode: form.postalCode.trim(),
            },
          }),
        },
      );

      if (!response.success || !response.shippingAddress) {
        throw new Error(response.message || "Unable to confirm checkout.");
      }

      const previousAmount = checkout.summary.totalAmount;

      setCheckout(response);
      setForm(response.shippingAddress);

      if (response.summary.totalAmount !== previousAmount) {
        setConfirmed(false);

        setError(
          "The product price has changed. Please review the updated total and confirm again.",
        );

        return;
      }

      setConfirmed(true);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to confirm shipping information.",
      );
    } finally {
      setSubmitting(false);
    }

  }

  async function handlePayment() {
  if (!checkout || !confirmed || paying || submitting) {
    return;
  }

  try {
    setPaying(true);
    setError("");

    const response = await apiRequest<PaymentResponse>(
      "/payments/create-checkout-session",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          listingId: checkout.listing._id,
          shippingAddress: {
            fullName: form.fullName.trim(),
            phone: form.phone.trim(),
            address: form.address.trim(),
            city: form.city.trim(),
            district: form.district.trim(),
            postalCode: form.postalCode.trim()
          }
        })
      }
    );

    if (!response.success || !response.checkoutUrl) {
      throw new Error(
        response.message ||
          "Unable to initiate Stripe payment."
      );
    }

    const paymentUrl = new URL(
      response.checkoutUrl
    );

    if (
      paymentUrl.protocol !== "https:" ||
      paymentUrl.hostname !== "checkout.stripe.com"
    ) {
      throw new Error("Invalid payment redirect URL.");
    }

    window.location.assign(paymentUrl.href);
  } catch (error) {
    setError(
      error instanceof Error
        ? error.message
        : "Unable to initiate payment."
    );

    setPaying(false);
  }
}

  if (loading) {
    return <CheckoutSkeleton />;
  }

  if (!checkout) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#f7faf8] px-4 py-16">
        <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-rose-50 text-3xl font-bold text-rose-600">
            !
          </div>

          <h1 className="mt-6 text-2xl font-bold text-slate-900">
            Checkout Unavailable
          </h1>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            {error || "Unable to retrieve this product."}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={`/login?redirect=${encodeURIComponent(
                `/checkout/${listingId}`,
              )}`}
              className={primaryButton}
            >
              Sign In
            </Link>

            <Link
              href="/listings"
              className="rounded-xl border border-slate-200 px-5 py-3.5 text-sm font-semibold text-slate-700 hover:border-[#075e46]"
            >
              Browse Listings
            </Link>
          </div>

          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setRequestKey((previous) => previous + 1);
            }}
            className="mt-5 text-sm font-semibold text-[#075e46] hover:underline"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  const { listing, buyer, seller, summary } = checkout;

  const image = getImage(listing.images);

  return (
    <main className="min-h-screen bg-[#f7faf8]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <Link
          href={`/listings/${listing._id}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#075e46] hover:underline"
        >
          ← Back to Product
        </Link>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#075e46]">
              Bechedaw Marketplace
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Checkout
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Review your purchase and confirm your delivery information.
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-[#075e46]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-5 w-5"
            >
              <rect x="5" y="10" width="14" height="11" rx="2" />
              <path d="M8 10V7a4 4 0 0 1 8 0v3" />
            </svg>
            Secure Checkout
          </div>
        </div>

        <div className="mt-8 rounded-2xl border border-slate-200 bg-white px-4 py-6 shadow-sm sm:px-8">
          <div className="mx-auto flex max-w-2xl items-center justify-between">
            {["Product", "Shipping", "Payment"].map((step, index) => {
              const currentStep = confirmed ? 2 : 1;

              return (
                <div
                  key={step}
                  className={`flex items-center ${index < 2 ? "flex-1" : ""}`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold ${
                        index <= currentStep
                          ? "bg-[#075e46] text-white"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {index < currentStep ? "✓" : index + 1}
                    </div>

                    <span
                      className={`text-xs font-semibold sm:text-sm ${
                        index <= currentStep
                          ? "text-[#075e46]"
                          : "text-slate-400"
                      }`}
                    >
                      {step}
                    </span>
                  </div>

                  {index < 2 && (
                    <div
                      className={`mx-3 mb-6 h-0.5 flex-1 sm:mx-5 ${
                        index < currentStep ? "bg-[#075e46]" : "bg-slate-200"
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700"
          >
            {error}
          </div>
        )}

        {confirmed && (
          <div
            role="status"
            className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700"
          >
            Shipping information verified successfully. Your payment is still
            pending.
          </div>
        )}

        <form
          onSubmit={handleConfirm}
          noValidate
          className="mt-6 grid items-start gap-6 lg:grid-cols-3"
        >
          <div className="min-w-0 space-y-6 lg:col-span-2">
            <section className={cardClass}>
              <h2 className="text-lg font-bold text-slate-900">
                Product Details
              </h2>

              <div className="mt-5 flex flex-col gap-5 sm:flex-row">
                <div className="flex h-48 w-full shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-100 sm:h-36 sm:w-40">
                  {image && !imageFailed ? (
                    <img
                      src={image}
                      alt={listing.title}
                      onError={() => setImageFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-sm text-slate-400">No Image</span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="break-words text-xl font-bold text-slate-900">
                    {listing.title}
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    Sold by{" "}
                    <span className="font-semibold text-[#075e46]">
                      {seller.businessName ||
                        seller.name ||
                        "Marketplace Seller"}
                    </span>
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {listing.condition && (
                      <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                        {listing.condition}
                      </span>
                    )}

                    {listing.location && (
                      <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                        {listing.location}
                      </span>
                    )}

                    <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                      Available
                    </span>
                  </div>

                  <p className="mt-4 text-2xl font-bold text-[#075e46]">
                    {formatMoney(summary.subtotal)}
                  </p>
                </div>
              </div>
            </section>

            <section className={cardClass}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    Shipping Information
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Enter your delivery address.
                  </p>
                </div>

                {confirmed && (
                  <button
                    type="button"
                    onClick={() => setConfirmed(false)}
                    className="text-sm font-semibold text-[#075e46] hover:underline"
                  >
                    Edit Address
                  </button>
                )}
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="fullName" className={labelClass}>
                    Full Name *
                  </label>

                  <input
                    id="fullName"
                    type="text"
                    autoComplete="name"
                    value={form.fullName}
                    disabled={confirmed || submitting}
                    maxLength={100}
                    onChange={(event) =>
                      updateField("fullName", event.target.value)
                    }
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="email" className={labelClass}>
                    Email Address
                  </label>

                  <input
                    id="email"
                    type="email"
                    value={buyer.email}
                    disabled
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="phone" className={labelClass}>
                    Phone Number *
                  </label>

                  <input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    disabled={confirmed || submitting}
                    maxLength={21}
                    onChange={(event) =>
                      updateField("phone", event.target.value)
                    }
                    placeholder="017XXXXXXXX"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="city" className={labelClass}>
                    City / Upazila *
                  </label>

                  <input
                    id="city"
                    type="text"
                    value={form.city}
                    disabled={confirmed || submitting}
                    maxLength={100}
                    onChange={(event) =>
                      updateField("city", event.target.value)
                    }
                    placeholder="Enter your city"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="district" className={labelClass}>
                    District *
                  </label>

                  <input
                    id="district"
                    type="text"
                    value={form.district}
                    disabled={confirmed || submitting}
                    maxLength={100}
                    onChange={(event) =>
                      updateField("district", event.target.value)
                    }
                    placeholder="Enter your district"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="postalCode" className={labelClass}>
                    Postal Code
                  </label>

                  <input
                    id="postalCode"
                    type="text"
                    inputMode="numeric"
                    autoComplete="postal-code"
                    value={form.postalCode}
                    disabled={confirmed || submitting}
                    maxLength={10}
                    onChange={(event) =>
                      updateField("postalCode", event.target.value)
                    }
                    placeholder="5200"
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="address" className={labelClass}>
                    Full Shipping Address *
                  </label>

                  <textarea
                    id="address"
                    rows={4}
                    autoComplete="street-address"
                    value={form.address}
                    disabled={confirmed || submitting}
                    maxLength={500}
                    onChange={(event) =>
                      updateField("address", event.target.value)
                    }
                    placeholder="House, road, village, area and delivery instructions..."
                    className={`${inputClass} resize-y leading-6`}
                  />

                  <p className="mt-2 text-right text-xs text-slate-400">
                    {form.address.length}/500
                  </p>
                </div>
              </div>
            </section>
          </div>

          <aside className="min-w-0 space-y-5 lg:sticky lg:top-24">
            <section className={cardClass}>
              <h2 className="text-lg font-bold text-slate-900">
                Order Summary
              </h2>

              <div className="mt-6 space-y-5">
                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-slate-500">Quantity</span>

                  <span className="font-semibold text-slate-800">1</span>
                </div>

                <div className="flex flex-wrap justify-between gap-3 text-sm">
                  <span className="text-slate-500">Subtotal</span>

                  <span className="font-semibold text-slate-800">
                    {formatMoney(summary.subtotal)}
                  </span>
                </div>

                <div className="flex flex-wrap justify-between gap-3 text-sm">
                  <span className="text-slate-500">Shipping Fee</span>

                  <span className="font-semibold text-emerald-600">
                    {summary.shippingFee === 0
                      ? "Free"
                      : formatMoney(summary.shippingFee)}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-sm">
                  <span className="text-slate-500">Currency</span>

                  <span className="font-semibold text-slate-800">
                    {summary.currency}
                  </span>
                </div>

                <div className="border-t border-dashed border-slate-200 pt-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="font-bold text-slate-900">Total</span>

                    <span className="break-words text-2xl font-bold text-[#075e46]">
                      {formatMoney(summary.totalAmount)}
                    </span>
                  </div>
                </div>
              </div>

              {!confirmed ? (
                <button
                  type="submit"
                  disabled={submitting}
                  className={`${primaryButton} mt-7 w-full`}
                >
                  {submitting ? "Verifying..." : "Confirm Shipping Details →"}
                </button>
              ) : (
                <div className="mt-7">
                  <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                    <p className="text-sm font-semibold text-emerald-700">
                      ✓ Shipping Details Verified
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handlePayment}
                    disabled={paying || submitting}
                    className={`${primaryButton} w-full`}
                  >
                    {paying ? (
                      <>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          className="h-5 w-5 animate-spin"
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
                        Redirecting to Stripe...
                      </>
                    ) : (
                      <>
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="h-5 w-5"
                        >
                          <rect x="3" y="5" width="18" height="14" rx="3" />

                          <path d="M3 10h18M7 15h4" />
                        </svg>
                        Pay {formatMoney(summary.totalAmount)}
                      </>
                    )}
                  </button>

                  <div className="mt-4 flex items-center justify-center gap-2">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-4 w-4 text-slate-400"
                    >
                      <rect x="5" y="10" width="14" height="11" rx="2" />

                      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                    </svg>

                    <p className="text-xs text-slate-500">
                      Secure payment powered by{" "}
                      <span className="text-sm font-bold text-[#635bff]">
                        stripe
                      </span>
                    </p>
                  </div>
                </div>
              )}

              <Link
                href="/listings"
                className="mt-5 block text-center text-sm font-semibold text-[#075e46] hover:underline"
              >
                Continue Shopping
              </Link>
            </section>

            <section className="rounded-2xl border border-emerald-100 bg-[#e8fff2] p-5">
              <div className="flex items-center gap-3">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-6 w-6 text-[#075e46]"
                >
                  <path d="M12 3 4 6v6c0 5 8 9 8 9s8-4 8-9V6l-8-3Z" />
                  <path d="m8 12 3 3 5-6" />
                </svg>

                <h3 className="font-bold text-[#075e46]">
                  Purchase Information
                </h3>
              </div>

              <ul className="mt-4 space-y-3 text-sm leading-6 text-emerald-800">
                <li>✓ Approved marketplace seller</li>
                <li>✓ Server-verified product price</li>
                <li>✓ Order tracking after purchase</li>
                <li>✓ Refund request support</li>
              </ul>
            </section>
          </aside>
        </form>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  const { listingId } = useParams<{
    listingId: string;
  }>();

  return <CheckoutContent key={listingId} listingId={listingId} />;
}
