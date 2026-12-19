import Link from "next/link";
import { useState } from "react";

export type Listing = {
  _id: string;
  title: string;
  images?: (string | { url?: string })[];
  price?: number;
  condition?: string;
  location?: string;
  status?: string;
  adminRemoved?: boolean;
};

export type Order = {
  _id: string;
  listingId: string;
  listingTitle?: string;
  listing?: Listing;
  seller?: {
    name?: string;
    businessName?: string;
    image?: string;
    profileImage?: string;
  };
  amount?: number;
  totalAmount?: number;
  status: string;
  paymentStatus: string;
  shippingAddress?: string | Record<string, unknown>;
  createdAt?: string;
  updatedAt?: string;
  confirmedAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
  refundedAt?: string;
  refundStatus?: string;
  refundReason?: string;
  hasReview?: boolean;
};

export type WishlistItem = {
  _id: string;
  listingId: string;
  listing?: Listing;
  createdAt?: string;
};

export const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#075e46] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#064b39] disabled:cursor-not-allowed disabled:opacity-50";

export const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-[#075e46] transition hover:bg-[#e8fff2] disabled:opacity-50";

export const fieldClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-500 placeholder:opacity-100 focus:border-[#075e46] focus:ring-2 focus:ring-[#075e46]/10";

export function money(value?: number) {
  return `BDT ${new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
  }).format(Number(value) || 0)}`;
}

export function formatDate(value?: string) {
  if (!value) return "Not available";

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "Not available"
    : date.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}

export function ProductImage({
  listing,
  className = "h-16 w-16",
}: {
  listing?: Listing;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const image = listing?.images?.[0];

  const url = typeof image === "string" ? image : image?.url;

  return (
    <div className={`overflow-hidden rounded-xl bg-[#e8fff2] ${className}`}>
      {url && !failed ? (
        <img
          src={url}
          alt={listing?.title || "Product"}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full min-h-16 items-center justify-center text-2xl font-bold text-[#075e46]/50">
          {listing?.title?.charAt(0) || "B"}
        </div>
      )}
    </div>
  );
}

export function StatusBadge({ status }: { status?: string }) {
  const value = status || "unknown";

  const styles: Record<string, string> = {
    active: "bg-emerald-100 text-emerald-800",
    approved: "bg-emerald-100 text-emerald-800",
    sold: "bg-blue-100 text-blue-800",
    rejected: "bg-red-100 text-red-800",
    removed: "bg-red-100 text-red-800",
    paid: "bg-emerald-100 text-emerald-800",
    delivered: "bg-emerald-100 text-emerald-800",
    confirmed: "bg-blue-100 text-blue-800",
    shipped: "bg-violet-100 text-violet-800",
    pending: "bg-amber-100 text-amber-800",
    unpaid: "bg-amber-100 text-amber-800",
    cancelled: "bg-red-100 text-red-800",
    failed: "bg-red-100 text-red-800",
    refunded: "bg-slate-100 text-slate-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
        styles[value] || "bg-slate-100 text-slate-700"
      }`}
    >
      {value.replace(/-/g, " ")}
    </span>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-14 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8fff2] text-2xl font-bold text-[#075e46]">
        B
      </div>

      <h3 className="mt-4 text-lg font-bold text-slate-900">{title}</h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
        {description}
      </p>

      <Link href="/listings" className={`${primaryButton} mt-6`}>
        Browse Marketplace
      </Link>
    </div>
  );
}

export function LoadingState() {
  return (
    <div role="status" aria-label="Loading" className="space-y-4">
      {[1, 2, 3].map((item) => (
        <div
          key={item}
          className="h-32 animate-pulse rounded-2xl bg-slate-200"
        />
      ))}
    </div>
  );
}

export function ErrorState({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center"
    >
      <p className="text-sm font-semibold text-red-700">{message}</p>

      {retry && (
        <button
          type="button"
          onClick={retry}
          className={`${primaryButton} mt-4`}
        >
          Try Again
        </button>
      )}
    </div>
  );
}
