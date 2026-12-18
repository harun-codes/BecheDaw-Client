
"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode
} from "react";

import { RoleGuard } from "@/components/auth/role-guard";
import { apiRequest } from "@/lib/api-client";

type Person = {
  _id?: string;
  name?: string;
  email?: string;
  profileImage?: string;
  businessName?: string;
};

type Listing = {
  _id?: string;
  title?: string;
  images?: Array<string | { url?: string }>;
  price?: number;
  condition?: string;
  status?: string;
};

type Review = {
  _id: string;
  buyerId?: string;
  sellerId?: string;
  listingId?: string;
  orderId?: string;
  rating?: number;
  comment?: string;
  moderationStatus: "active" | "removed";
  removalReason?: string;
  removedBy?: string;
  removedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  reviewer?: Person | null;
  seller?: Person | null;
  listing?: Listing | null;
};

type RatingDistribution = {
  five: number;
  four: number;
  three: number;
  two: number;
  one: number;
};

type ReviewStatistics = {
  totalReviews: number;
  activeReviews: number;
  removedReviews: number;
  averageRating: number | null;
  ratingDistribution: RatingDistribution;
};

type StatisticsResponse = {
  success: boolean;
  statistics: ReviewStatistics;
};

type ReviewsResponse = {
  success: boolean;
  count: number;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  reviews: Review[];
};

type ReviewDetailsResponse = {
  success: boolean;
  review: Review;
};

type RemoveReviewResponse = {
  success: boolean;
  message: string;
  reviewId: string;
  moderationStatus: "removed";
  removalReason: string;
  removedBy: string;
  removedAt: string;
};

type ModalState = {
  type: "details" | "remove";
  review: Review;
};

type IconName =
  | "star"
  | "message"
  | "check"
  | "trash"
  | "search"
  | "refresh"
  | "eye"
  | "close"
  | "alert"
  | "left"
  | "right"
  | "package";

type StatTone =
  | "blue"
  | "green"
  | "amber"
  | "red";

const REVIEWS_API = "/admin/reviews";

const PAGE_LIMIT = 10;

const FIELD_CLASS =
  "w-full min-w-0 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-500 placeholder:opacity-100 focus:border-[#075e46] focus:ring-2 focus:ring-emerald-100";

const PRIMARY_BUTTON =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#075e46] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#064d3a] disabled:cursor-not-allowed disabled:opacity-50";

const SECONDARY_BUTTON =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50";

const RATING_ROWS: {
  rating: number;
  key: keyof RatingDistribution;
}[] = [
  { rating: 5, key: "five" },
  { rating: 4, key: "four" },
  { rating: 3, key: "three" },
  { rating: 2, key: "two" },
  { rating: 1, key: "one" }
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
    case "star":
      return (
        <svg {...common}>
          <path d="m12 3 2.8 5.7 6.3.9-4.5 4.4 1 6.2-5.6-3-5.6 3 1-6.2-4.5-4.4 6.3-.9L12 3Z" />
        </svg>
      );

    case "message":
      return (
        <svg {...common}>
          <path d="M21 11a8 8 0 0 1-8 8H8l-5 3v-6a8 8 0 0 1 8-13h2a8 8 0 0 1 8 8Z" />
          <path d="M8 9h8M8 13h5" />
        </svg>
      );

    case "check":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="m8 12 3 3 5-6" />
        </svg>
      );

    case "trash":
      return (
        <svg {...common}>
          <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" />
        </svg>
      );

    case "search":
      return (
        <svg {...common}>
          <circle cx="10.5" cy="10.5" r="7" />
          <path d="m16 16 5 5" />
        </svg>
      );

    case "refresh":
      return (
        <svg {...common}>
          <path d="M20 7v5h-5M4 17v-5h5" />
          <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" />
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
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      );

    case "alert":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v5M12 16h.01" />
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

    case "package":
      return (
        <svg {...common}>
          <path d="m12 3 9 5v8l-9 5-9-5V8l9-5Z" />
          <path d="m3 8 9 5 9-5M12 13v8M7.5 5.5l9 5" />
        </svg>
      );

    default:
      return null;
  }
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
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
    minute: "2-digit"
  }).format(date);
}

function formatPrice(value?: number): string {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value)
  ) {
    return "Not recorded";
  }

  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2
  }).format(value);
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

function getListingImage(
  listing?: Listing | null
): string {
  const image = listing?.images?.[0];

  if (typeof image === "string") {
    return image;
  }

  return image?.url || "";
}

function RatingStars({
  rating,
  showValue = true
}: {
  rating?: number | null;
  showValue?: boolean;
}) {
  if (
    typeof rating !== "number" ||
    !Number.isFinite(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    return (
      <span className="text-sm font-medium text-slate-600">
        Not rated
      </span>
    );
  }

  return (
    <div
      className="inline-flex flex-wrap items-center gap-2"
      aria-label={`${rating} out of 5 stars`}
    >
      <div className="flex items-center gap-0.5">

        {Array.from({ length: 5 }).map((_, index) => {
          const fill = Math.min(
            100,
            Math.max(0, (rating - index) * 100)
          );

          return (
            <span
              key={index}
              aria-hidden="true"
              className="relative inline-block text-xl leading-none text-slate-300"
            >
              ★

              <span
                className="absolute inset-y-0 left-0 overflow-hidden text-amber-500"
                style={{ width: `${fill}%` }}
              >
                ★
              </span>
            </span>
          );
        })}

      </div>

      {showValue && (
        <span className="text-sm font-bold text-slate-800">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}

function ReviewStatus({
  status
}: {
  status: Review["moderationStatus"];
}) {
  const removed = status === "removed";

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold ${
        removed
          ? "bg-red-100 text-red-800"
          : "bg-emerald-100 text-emerald-800"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${
          removed
            ? "bg-red-500"
            : "bg-emerald-500"
        }`}
      />

      {removed ? "Removed" : "Active"}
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
  value: string | number;
  description: string;
  icon: IconName;
  tone: StatTone;
}) {
  const toneStyles: Record<StatTone, string> = {
    blue: "bg-blue-50 text-blue-700",
    green: "bg-emerald-50 text-emerald-700",
    amber: "bg-amber-50 text-amber-700",
    red: "bg-red-50 text-red-700"
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">

      <div className="flex items-start justify-between gap-3">

        <div>
          <p className="text-sm font-semibold text-slate-600">
            {title}
          </p>

          <h3 className="mt-3 text-3xl font-bold tracking-tight text-[#103f32]">
            {typeof value === "number"
              ? value.toLocaleString("en-US")
              : value}
          </h3>
        </div>

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${toneStyles[tone]}`}
        >
          <Icon name={icon} className="h-6 w-6" />
        </div>

      </div>

      <p className="mt-3 text-xs leading-5 text-slate-600">
        {description}
      </p>

    </div>
  );
}

function RatingOverview({
  statistics,
  loading
}: {
  statistics: ReviewStatistics | null;
  loading: boolean;
}) {
  const distribution =
    statistics?.ratingDistribution;

  const totalRated = distribution
    ? Object.values(distribution).reduce(
        (sum, value) => sum + value,
        0
      )
    : 0;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">

      <div className="mb-6">
        <h2 className="text-xl font-bold text-[#103f32]">
          Rating Distribution
        </h2>

        <p className="mt-1 text-sm text-slate-600">
          Rating breakdown of active marketplace reviews.
        </p>
      </div>

      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[220px_1fr]">

        <div className="flex flex-col items-center justify-center rounded-2xl border border-amber-100 bg-amber-50/60 p-6 text-center">

          <p className="text-5xl font-bold text-[#103f32]">
            {loading
              ? "—"
              : statistics?.averageRating != null
                ? statistics.averageRating.toFixed(1)
                : "—"}
          </p>

          <p className="mb-3 mt-2 text-sm font-medium text-slate-600">
            Average rating out of 5
          </p>

          <RatingStars
            rating={statistics?.averageRating}
            showValue={false}
          />

          <p className="mt-4 text-xs font-medium text-slate-600">
            {loading
              ? "Loading ratings..."
              : statistics
                ? `Based on ${totalRated} active ratings`
                : "Ratings unavailable"}
          </p>

        </div>

        <div className="space-y-4">

          {RATING_ROWS.map(({ rating, key }) => {
            const count = distribution?.[key] ?? 0;

            const percentage =
              totalRated > 0
                ? (count / totalRated) * 100
                : 0;

            return (
              <div
                key={rating}
                className="flex items-center gap-3 sm:gap-4"
              >

                <div className="flex w-10 shrink-0 items-center gap-1 text-sm font-bold text-slate-700">
                  {rating}

                  <span className="text-lg text-amber-500">
                    ★
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-label={`${rating} star reviews`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(percentage)}
                  className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100"
                >
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-500"
                    style={{
                      width: `${percentage}%`
                    }}
                  />
                </div>

                <span className="w-10 shrink-0 text-right text-sm font-semibold text-slate-700">
                  {loading || !statistics ? "—" : count}
                </span>

                <span className="w-12 shrink-0 text-right text-xs font-medium text-slate-600">
                  {loading || !statistics
                    ? "—"
                    : `${Math.round(percentage)}%`}
                </span>

              </div>
            );
          })}

        </div>

      </div>

    </section>
  );
}

function PersonInfo({
  person,
  fallback,
  showBusinessName = false
}: {
  person?: Person | null;
  fallback: string;
  showBusinessName?: boolean;
}) {
  const name =
    (showBusinessName
      ? person?.businessName
      : undefined) ||
    person?.name ||
    fallback;

  return (
    <div className="flex min-w-0 items-center gap-3">

      <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-emerald-100 text-sm font-bold text-[#075e46]">
        {getInitials(name)}
      </div>

      <div className="min-w-0">
        <p className="break-words text-sm font-bold text-slate-800">
          {name}
        </p>

        <p className="mt-1 break-all text-xs text-slate-600">
          {person?.email || "Email not recorded"}
        </p>
      </div>

    </div>
  );
}

function ProductInfo({
  listing
}: {
  listing?: Listing | null;
}) {
  const image = getListingImage(listing);

  return (
    <div className="flex min-w-0 items-center gap-3">

      <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-emerald-50 text-[#075e46]">

        <Icon
          name="package"
          className="h-6 w-6"
        />

        {image && (
          <img
            src={image}
            alt={listing?.title || "Product"}
            className="absolute inset-0 h-full w-full object-cover"
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        )}

      </div>

      <div className="min-w-0">

        <p className="max-w-[180px] break-words text-sm font-bold text-slate-800">
          {listing?.title || "Listing unavailable"}
        </p>

        <p className="mt-1 text-xs font-medium text-slate-600">
          {formatPrice(listing?.price)}
        </p>

      </div>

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

      <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
        {label}
      </p>

      <p className="mt-2 whitespace-pre-wrap break-words text-sm font-semibold text-slate-800">
        {value === undefined ||
        value === null ||
        value === ""
          ? "Not recorded"
          : value}
      </p>

    </div>
  );
}

function Modal({
  title,
  subtitle,
  children,
  footer,
  onClose,
  busy = false,
  danger = false
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
  onClose: () => void;
  busy?: boolean;
  danger?: boolean;
}) {
  const dialogRef =
    useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) {
      return;
    }

    if (!dialog.open) {
      dialog.showModal();
    }

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      if (dialog.open) {
        dialog.close();
      }

      document.body.style.overflow =
        previousOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="review-modal-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!busy) {
          onClose();
        }
      }}
      onClick={(event) => {
        if (
          event.target === event.currentTarget &&
          !busy
        ) {
          onClose();
        }
      }}
      className={`fixed inset-0 m-auto max-h-[92vh] w-[calc(100%-2rem)] overflow-hidden rounded-2xl border-0 bg-white p-0 text-slate-900 shadow-2xl backdrop:bg-black/55 backdrop:backdrop-blur-sm ${
        danger
          ? "max-w-xl"
          : "max-w-4xl"
      }`}
    >

      <div className="flex max-h-[92vh] flex-col">

        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-200 p-5 sm:p-7">

          <div>

            <div
              className={`inline-flex rounded-xl p-3 ${
                danger
                  ? "bg-red-100 text-red-700"
                  : "bg-emerald-50 text-[#075e46]"
              }`}
            >
              <Icon
                name={danger ? "trash" : "message"}
                className="h-6 w-6"
              />
            </div>

            <h2
              id="review-modal-title"
              className={`mt-3 text-2xl font-bold ${
                danger
                  ? "text-slate-900"
                  : "text-[#103f32]"
              }`}
            >
              {title}
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              {subtitle}
            </p>

          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 transition hover:bg-slate-200 disabled:opacity-40"
          >
            <Icon name="close" />
          </button>

        </header>

        <div className="overflow-y-auto p-5 sm:p-7">
          {children}
        </div>

        <footer className="flex shrink-0 flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50 p-5 sm:flex-row sm:justify-end sm:p-6">
          {footer}
        </footer>

      </div>

    </dialog>
  );
}

function ReviewActions({
  review,
  onDetails,
  onRemove
}: {
  review: Review;
  onDetails: (review: Review) => void;
  onRemove: (review: Review) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">

      <button
        type="button"
        onClick={() => onDetails(review)}
        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2.5 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
      >
        <Icon
          name="eye"
          className="h-4 w-4"
        />

        Details
      </button>

      {review.moderationStatus !== "removed" ? (

        <button
          type="button"
          onClick={() => onRemove(review)}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100"
        >
          <Icon
            name="trash"
            className="h-4 w-4"
          />

          Remove
        </button>

      ) : (

        <span className="text-xs font-semibold text-slate-500">
          Moderated
        </span>

      )}

    </div>
  );
}

function AdminReviewsContent() {
  const [statistics, setStatistics] =
    useState<ReviewStatistics | null>(null);

  const [reviews, setReviews] =
    useState<Review[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [statsLoading, setStatsLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [statsError, setStatsError] =
    useState("");

  const [notice, setNotice] =
    useState("");

  const [searchInput, setSearchInput] =
    useState("");

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("all");

  const [ratingFilter, setRatingFilter] =
    useState("all");

  const [page, setPage] =
    useState(1);

  const [total, setTotal] =
    useState(0);

  const [totalPages, setTotalPages] =
    useState(1);

  const [refreshKey, setRefreshKey] =
    useState(0);

  const [modal, setModal] =
    useState<ModalState | null>(null);

  const [detailLoading, setDetailLoading] =
    useState(false);

  const [detailError, setDetailError] =
    useState("");

  const [removalReason, setRemovalReason] =
    useState("");

  const [removeError, setRemoveError] =
    useState("");

  const [removing, setRemoving] =
    useState(false);

  const detailRequestId = useRef(0);
  const removalLock = useRef(false);

  useEffect(() => {
    let active = true;

    const controller =
      new AbortController();

    const fetchStatistics = async () => {
      if (!active) {
        return;
      }

      setStatsLoading(true);
      setStatsError("");

      try {
        const response =
          await apiRequest<StatisticsResponse>(
            `${REVIEWS_API}/stats`,
            {
              signal: controller.signal
            }
          );

        if (
          !response.success ||
          !response.statistics
        ) {
          throw new Error(
            "Unable to retrieve review statistics."
          );
        }

        if (active) {
          setStatistics(
            response.statistics
          );
        }

      } catch (error) {
        if (active) {
          setStatistics(null);
          setStatsError(
            getErrorMessage(error)
          );
        }

      } finally {
        if (active) {
          setStatsLoading(false);
        }
      }
    };

    void Promise.resolve().then(
      fetchStatistics
    );

    return () => {
      active = false;
      controller.abort();
    };

  }, [refreshKey]);

  useEffect(() => {
    let active = true;

    const controller =
      new AbortController();

    const fetchReviews = async () => {
      if (!active) {
        return;
      }

      setLoading(true);
      setError("");

      try {
        const params =
          new URLSearchParams();

        params.set(
          "page",
          String(page)
        );

        params.set(
          "limit",
          String(PAGE_LIMIT)
        );

        if (search) {
          params.set(
            "search",
            search
          );
        }

        if (statusFilter !== "all") {
          params.set(
            "status",
            statusFilter
          );
        }

        if (ratingFilter !== "all") {
          params.set(
            "rating",
            ratingFilter
          );
        }

        const response =
          await apiRequest<ReviewsResponse>(
            `${REVIEWS_API}?${params.toString()}`,
            {
              signal: controller.signal
            }
          );

        if (
          !response.success ||
          !Array.isArray(response.reviews)
        ) {
          throw new Error(
            "Unable to retrieve marketplace reviews."
          );
        }

        if (!active) {
          return;
        }

        const nextTotalPages =
          Math.max(
            response.totalPages ?? 1,
            1
          );

        if (page > nextTotalPages) {
          setPage(nextTotalPages);
          return;
        }

        setReviews(response.reviews);

        setTotal(
          response.total ?? 0
        );

        setTotalPages(nextTotalPages);

      } catch (error) {
        if (!active) {
          return;
        }

        setReviews([]);
        setTotal(0);
        setTotalPages(1);

        setError(
          getErrorMessage(error)
        );

      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void Promise.resolve().then(
      fetchReviews
    );

    return () => {
      active = false;
      controller.abort();
    };

  }, [
    page,
    search,
    statusFilter,
    ratingFilter,
    refreshKey
  ]);

  const handleRefresh = () => {
    setRefreshKey(
      (previous) => previous + 1
    );
  };

  const handleSearch = (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleClearFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatusFilter("all");
    setRatingFilter("all");
    setPage(1);
  };

  const handleOpenDetails = async (
    review: Review
  ) => {
    const requestId =
      ++detailRequestId.current;

    setModal({
      type: "details",
      review
    });

    setDetailLoading(true);
    setDetailError("");

    try {
      const response =
        await apiRequest<ReviewDetailsResponse>(
          `${REVIEWS_API}/${encodeURIComponent(review._id)}`
        );

      if (
        !response.success ||
        !response.review
      ) {
        throw new Error(
          "Unable to retrieve review details."
        );
      }

      if (
        requestId ===
        detailRequestId.current
      ) {
        setModal({
          type: "details",
          review: response.review
        });
      }

    } catch (error) {
      if (
        requestId ===
        detailRequestId.current
      ) {
        setDetailError(
          getErrorMessage(error)
        );
      }

    } finally {
      if (
        requestId ===
        detailRequestId.current
      ) {
        setDetailLoading(false);
      }
    }
  };

  const handleOpenRemove = (
    review: Review
  ) => {
    if (
      review.moderationStatus ===
      "removed"
    ) {
      return;
    }

    detailRequestId.current += 1;

    setDetailLoading(false);
    setDetailError("");
    setRemovalReason("");
    setRemoveError("");
    setNotice("");

    setModal({
      type: "remove",
      review
    });
  };

  const handleCloseModal = () => {
    if (removalLock.current) {
      return;
    }

    detailRequestId.current += 1;

    setModal(null);
    setDetailLoading(false);
    setDetailError("");
    setRemovalReason("");
    setRemoveError("");
  };

  const handleRemoveReview = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (
      !modal ||
      modal.type !== "remove" ||
      removalLock.current
    ) {
      return;
    }

    const reason =
      removalReason.trim();

    if (reason.length < 3) {
      setRemoveError(
        "Please provide a valid removal reason containing at least 3 characters."
      );

      return;
    }

    if (reason.length > 500) {
      setRemoveError(
        "Removal reason cannot exceed 500 characters."
      );

      return;
    }

    const reviewId =
      modal.review._id;

    removalLock.current = true;

    setRemoving(true);
    setRemoveError("");

    try {
      const response =
        await apiRequest<RemoveReviewResponse>(
          `${REVIEWS_API}/${encodeURIComponent(reviewId)}/remove`,
          {
            method: "PATCH",
            body: JSON.stringify({
              reason
            })
          }
        );

      if (!response.success) {
        throw new Error(
          response.message ||
          "Unable to remove review."
        );
      }

      setReviews((previous) =>
        previous
          .map((review) =>
            review._id === reviewId
              ? {
                  ...review,
                  moderationStatus:
                    "removed" as const,
                  removalReason:
                    response.removalReason,
                  removedBy:
                    response.removedBy,
                  removedAt:
                    response.removedAt
                }
              : review
          )
          .filter((review) =>
            statusFilter === "active"
              ? review.moderationStatus !== "removed"
              : true
          )
      );

      setModal(null);
      setRemovalReason("");

      setNotice(
        response.message ||
        "Review removed successfully."
      );

      setRefreshKey(
        (previous) => previous + 1
      );

    } catch (error) {
      setRemoveError(
        getErrorMessage(error)
      );

    } finally {
      removalLock.current = false;
      setRemoving(false);
    }
  };

  const firstRecord =
    total === 0
      ? 0
      : (page - 1) * PAGE_LIMIT + 1;

  const lastRecord =
    Math.min(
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
              Manage Reviews
            </h1>

            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Monitor customer feedback, marketplace ratings
              and review moderation.
            </p>

          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading || statsLoading}
            className={SECONDARY_BUTTON}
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

        {notice && (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800"
          >

            <Icon
              name="check"
              className="mt-0.5 h-5 w-5 shrink-0"
            />

            <p className="flex-1">
              {notice}
            </p>

            <button
              type="button"
              onClick={() => setNotice("")}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 hover:bg-emerald-100"
            >
              <Icon
                name="close"
                className="h-4 w-4"
              />
            </button>

          </div>
        )}

        <section>

          <div className="mb-4">

            <h2 className="text-xl font-bold text-[#103f32]">
              Review Overview
            </h2>

            <p className="mt-1 text-sm text-slate-600">
              Platform-wide customer review statistics.
            </p>

          </div>

          {statsError && (
            <div
              role="alert"
              className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
            >

              <span>
                Statistics unavailable: {statsError}
              </span>

              <button
                type="button"
                onClick={handleRefresh}
                className="font-bold underline"
              >
                Retry
              </button>

            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Total Reviews"
              value={statistics?.totalReviews ?? "—"}
              description="All registered marketplace reviews"
              icon="message"
              tone="blue"
            />

            <StatCard
              title="Average Rating"
              value={
                statistics?.averageRating != null
                  ? `${statistics.averageRating.toFixed(1)} / 5`
                  : "—"
              }
              description="Average rating of active reviews"
              icon="star"
              tone="amber"
            />

            <StatCard
              title="Active Reviews"
              value={statistics?.activeReviews ?? "—"}
              description="Reviews currently active"
              icon="check"
              tone="green"
            />

            <StatCard
              title="Removed Reviews"
              value={statistics?.removedReviews ?? "—"}
              description="Reviews removed by administrators"
              icon="trash"
              tone="red"
            />

          </div>

        </section>

        <RatingOverview
          statistics={statistics}
          loading={statsLoading}
        />

        <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-200 p-5 sm:p-6">

            <h2 className="text-xl font-bold text-[#103f32]">
              Review Directory
            </h2>

            <p className="mt-1 text-sm text-slate-600">
              Search, inspect and moderate marketplace reviews.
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
                  aria-label="Search reviews"
                  value={searchInput}
                  maxLength={200}
                  onChange={(event) =>
                    setSearchInput(
                      event.target.value
                    )
                  }
                  placeholder="Search reviewer, seller, product or comment..."
                  className={`${FIELD_CLASS} pl-12`}
                />

              </div>

              <button
                type="submit"
                className={PRIMARY_BUTTON}
              >

                <Icon
                  name="search"
                  className="h-4 w-4"
                />

                Search

              </button>

              <button
                type="button"
                onClick={handleClearFilters}
                className={SECONDARY_BUTTON}
              >
                Clear Filters
              </button>

            </form>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">

              <div>

                <label
                  htmlFor="review-status"
                  className="mb-2 block text-sm font-semibold text-slate-800"
                >
                  Review Status
                </label>

                <select
                  id="review-status"
                  value={statusFilter}
                  onChange={(event) => {
                    setPage(1);

                    setStatusFilter(
                      event.target.value
                    );
                  }}
                  className={FIELD_CLASS}
                >

                  <option value="all">
                    All Reviews
                  </option>

                  <option value="active">
                    Active Reviews
                  </option>

                  <option value="removed">
                    Removed Reviews
                  </option>

                </select>

              </div>

              <div>

                <label
                  htmlFor="review-rating"
                  className="mb-2 block text-sm font-semibold text-slate-800"
                >
                  Rating
                </label>

                <select
                  id="review-rating"
                  value={ratingFilter}
                  onChange={(event) => {
                    setPage(1);

                    setRatingFilter(
                      event.target.value
                    );
                  }}
                  className={FIELD_CLASS}
                >

                  <option value="all">
                    All Ratings
                  </option>

                  <option value="5">
                    5 Stars
                  </option>

                  <option value="4">
                    4 Stars
                  </option>

                  <option value="3">
                    3 Stars
                  </option>

                  <option value="2">
                    2 Stars
                  </option>

                  <option value="1">
                    1 Star
                  </option>

                </select>

              </div>

            </div>

          </div>

          <div className="flex flex-col justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center">

            <div>

              <p className="text-sm font-bold text-slate-800">
                Marketplace Reviews
              </p>

              <p className="mt-1 text-xs text-slate-600">
                {loading
                  ? "Loading reviews..."
                  : error
                    ? "Reviews unavailable"
                    : `${total} matching reviews`}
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
              className="space-y-4 p-5 sm:p-7"
            >

              {Array.from({ length: 5 }).map(
                (_, index) => (
                  <div
                    key={index}
                    className="flex animate-pulse items-center gap-4 rounded-xl border border-slate-100 p-4"
                  >

                    <div className="h-12 w-12 shrink-0 rounded-full bg-slate-200" />

                    <div className="flex-1 space-y-3">

                      <div className="h-4 w-2/5 rounded bg-slate-200" />

                      <div className="h-3 w-3/4 rounded bg-slate-100" />

                    </div>

                    <div className="hidden h-9 w-24 rounded-lg bg-slate-200 sm:block" />

                  </div>
                )
              )}

              <p className="text-center text-sm font-medium text-slate-600">
                Loading marketplace reviews...
              </p>

            </div>

          ) : error ? (

            <div className="p-5 sm:p-8">

              <div
                role="alert"
                className="flex flex-col items-center rounded-2xl border border-red-200 bg-red-50 p-8 text-center"
              >

                <div className="rounded-full bg-red-100 p-4 text-red-700">

                  <Icon
                    name="alert"
                    className="h-8 w-8"
                  />

                </div>

                <h3 className="mt-4 text-lg font-bold text-red-800">
                  Unable to Load Reviews
                </h3>

                <p className="mt-2 text-sm text-red-700">
                  {error}
                </p>

                <button
                  type="button"
                  onClick={handleRefresh}
                  className={`${PRIMARY_BUTTON} mt-5`}
                >
                  Try Again
                </button>

              </div>

            </div>

          ) : reviews.length === 0 ? (

            <div className="flex min-h-80 flex-col items-center justify-center px-5 py-12 text-center">

              <div className="rounded-2xl bg-emerald-50 p-5 text-[#075e46]">

                <Icon
                  name="message"
                  className="h-10 w-10"
                />

              </div>

              <h3 className="mt-5 text-xl font-bold text-slate-800">
                No Reviews Found
              </h3>

              <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">
                No reviews match your current filters.
                Customer reviews will appear here when
                they become available.
              </p>

              <button
                type="button"
                onClick={handleClearFilters}
                className={`${PRIMARY_BUTTON} mt-5`}
              >
                Clear All Filters
              </button>

            </div>

          ) : (

            <>

              <div className="hidden w-full overflow-x-auto lg:block">

                <table className="w-full min-w-[1180px] border-collapse text-left">

                  <thead className="bg-slate-50">

                    <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wide text-slate-600">

                      <th className="px-5 py-4">
                        Reviewer
                      </th>

                      <th className="px-5 py-4">
                        Product
                      </th>

                      <th className="px-5 py-4">
                        Seller
                      </th>

                      <th className="px-5 py-4">
                        Rating
                      </th>

                      <th className="px-5 py-4">
                        Review
                      </th>

                      <th className="px-5 py-4">
                        Status
                      </th>

                      <th className="px-5 py-4">
                        Date
                      </th>

                      <th className="px-5 py-4">
                        Actions
                      </th>

                    </tr>

                  </thead>

                  <tbody className="divide-y divide-slate-100">

                    {reviews.map((review) => (

                      <tr
                        key={review._id}
                        className="transition hover:bg-emerald-50/30"
                      >

                        <td className="px-5 py-5">

                          <PersonInfo
                            person={review.reviewer}
                            fallback="Unknown Reviewer"
                          />

                        </td>

                        <td className="px-5 py-5">

                          <ProductInfo
                            listing={review.listing}
                          />

                        </td>

                        <td className="px-5 py-5">

                          <PersonInfo
                            person={review.seller}
                            fallback="Unknown Seller"
                            showBusinessName
                          />

                        </td>

                        <td className="px-5 py-5">

                          <RatingStars
                            rating={review.rating}
                          />

                        </td>

                        <td className="px-5 py-5">

                          <p className="line-clamp-2 max-w-[220px] break-words text-sm leading-6 text-slate-700">

                            {review.comment ||
                              "No comment provided."}

                          </p>

                        </td>

                        <td className="px-5 py-5">

                          <ReviewStatus
                            status={review.moderationStatus}
                          />

                        </td>

                        <td className="whitespace-nowrap px-5 py-5 text-xs font-medium text-slate-600">

                          {formatDate(
                            review.createdAt
                          )}

                        </td>

                        <td className="px-5 py-5">

                          <ReviewActions
                            review={review}
                            onDetails={(item) =>
                              void handleOpenDetails(item)
                            }
                            onRemove={handleOpenRemove}
                          />

                        </td>

                      </tr>

                    ))}

                  </tbody>

                </table>

              </div>

              <div className="space-y-4 p-4 lg:hidden">

                {reviews.map((review) => (

                  <article
                    key={review._id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                  >

                    <div className="flex flex-wrap items-start justify-between gap-3">

                      <PersonInfo
                        person={review.reviewer}
                        fallback="Unknown Reviewer"
                      />

                      <ReviewStatus
                        status={review.moderationStatus}
                      />

                    </div>

                    <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50 p-3">

                      <ProductInfo
                        listing={review.listing}
                      />

                      <p className="mt-3 break-words text-xs font-medium text-slate-600">

                        Seller:{" "}

                        {review.seller?.businessName ||
                          review.seller?.name ||
                          "Unknown Seller"}

                      </p>

                    </div>

                    <div className="mt-4">

                      <RatingStars
                        rating={review.rating}
                      />

                      <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">

                        {review.comment ||
                          "No comment provided."}

                      </p>

                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">

                      <span className="text-xs font-medium text-slate-600">

                        {formatDate(
                          review.createdAt
                        )}

                      </span>

                      <ReviewActions
                        review={review}
                        onDetails={(item) =>
                          void handleOpenDetails(item)
                        }
                        onRemove={handleOpenRemove}
                      />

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

                  {" "}reviews

                </p>

                <div className="flex flex-wrap items-center justify-between gap-3">

                  <button
                    type="button"
                    disabled={
                      page <= 1 || loading
                    }
                    onClick={() =>
                      setPage((previous) =>
                        Math.max(
                          previous - 1,
                          1
                        )
                      )
                    }
                    className={SECONDARY_BUTTON}
                  >

                    <Icon
                      name="left"
                      className="h-4 w-4"
                    />

                    Previous

                  </button>

                  <span className="whitespace-nowrap text-sm font-bold text-[#103f32]">
                    {page} / {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={
                      page >= totalPages ||
                      loading
                    }
                    onClick={() =>
                      setPage((previous) =>
                        Math.min(
                          previous + 1,
                          totalPages
                        )
                      )
                    }
                    className={SECONDARY_BUTTON}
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
                name="check"
                className="h-6 w-6"
              />

            </div>

            <div>

              <h3 className="font-bold text-[#103f32]">
                Review Moderation Policy
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                Remove reviews that contain abusive,
                fraudulent, inappropriate or misleading
                content. Removed reviews are retained for
                administrative records and excluded from
                active rating statistics. Public review
                endpoints must also exclude removed reviews.
              </p>

            </div>

          </div>

        </section>

        <footer className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-xs text-slate-600 sm:flex-row">

          <p>Bechedaw Administration Dashboard</p>

          <p>Review Management</p>

        </footer>

      </div>

      {modal?.type === "details" && (

        <Modal
          key="review-details"
          title="Review Details"
          subtitle="Inspect the complete customer review and moderation information."
          onClose={handleCloseModal}
          footer={
            <>

              {modal.review.moderationStatus !==
                "removed" && (

                <button
                  type="button"
                  disabled={detailLoading}
                  onClick={() =>
                    handleOpenRemove(
                      modal.review
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-5 py-3 text-sm font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
                >

                  <Icon
                    name="trash"
                    className="h-4 w-4"
                  />

                  Remove Review

                </button>

              )}

              <button
                type="button"
                onClick={handleCloseModal}
                className={PRIMARY_BUTTON}
              >
                Close Details
              </button>

            </>
          }
        >

          <div className="space-y-6">

            {detailLoading && (

              <div
                role="status"
                className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4 text-sm font-medium text-[#075e46]"
              >

                <div className="h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-emerald-200 border-t-[#075e46]" />

                Loading complete review details...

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
                  from the review directory.
                </p>

              </div>

            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">

                <p className="text-xs font-bold uppercase tracking-wide text-amber-800">
                  Customer Rating
                </p>

                <div className="mt-3">

                  <RatingStars
                    rating={modal.review.rating}
                  />

                </div>

              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">

                <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
                  Moderation Status
                </p>

                <div className="mt-3">

                  <ReviewStatus
                    status={
                      modal.review.moderationStatus
                    }
                  />

                </div>

              </div>

            </div>

            <section>

              <h3 className="mb-3 font-bold text-[#103f32]">
                Customer Review
              </h3>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">

                <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-800">

                  {modal.review.comment ||
                    "No comment provided."}

                </p>

              </div>

            </section>

            <section>

              <h3 className="mb-3 font-bold text-[#103f32]">
                Reviewer and Seller Information
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div className="rounded-xl border border-slate-200 bg-white p-4">

                  <p className="mb-4 text-xs font-bold uppercase tracking-wide text-slate-600">
                    Customer / Reviewer
                  </p>

                  <PersonInfo
                    person={
                      modal.review.reviewer
                    }
                    fallback="Unknown Reviewer"
                  />

                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-4">

                  <p className="mb-4 text-xs font-bold uppercase tracking-wide text-slate-600">
                    Seller
                  </p>

                  <PersonInfo
                    person={
                      modal.review.seller
                    }
                    fallback="Unknown Seller"
                    showBusinessName
                  />

                </div>

              </div>

            </section>

            <section>

              <h3 className="mb-3 font-bold text-[#103f32]">
                Product Information
              </h3>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

                <ProductInfo
                  listing={modal.review.listing}
                />

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <DetailField
                    label="Condition"
                    value={
                      modal.review.listing
                        ?.condition
                    }
                  />

                  <DetailField
                    label="Listing Status"
                    value={
                      modal.review.listing
                        ?.status
                    }
                  />

                </div>

              </div>

            </section>

            <section>

              <h3 className="mb-3 font-bold text-[#103f32]">
                Review Information
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                <DetailField
                  label="Review ID"
                  value={modal.review._id}
                />

                <DetailField
                  label="Order ID"
                  value={modal.review.orderId}
                />

                <DetailField
                  label="Created At"
                  value={formatDate(
                    modal.review.createdAt
                  )}
                />

                <DetailField
                  label="Last Updated"
                  value={formatDate(
                    modal.review.updatedAt
                  )}
                />

              </div>

            </section>

            {modal.review.moderationStatus ===
              "removed" && (

              <section className="rounded-xl border border-red-200 bg-red-50 p-5">

                <div className="flex items-center gap-2">

                  <Icon
                    name="alert"
                    className="h-5 w-5 text-red-700"
                  />

                  <h3 className="font-bold text-red-800">
                    Moderation Information
                  </h3>

                </div>

                <div className="mt-4 space-y-3">

                  <DetailField
                    label="Removal Reason"
                    value={
                      modal.review.removalReason
                    }
                  />

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                    <DetailField
                      label="Removed By"
                      value={
                        modal.review.removedBy
                      }
                    />

                    <DetailField
                      label="Removed At"
                      value={formatDate(
                        modal.review.removedAt
                      )}
                    />

                  </div>

                </div>

              </section>

            )}

          </div>

        </Modal>

      )}

      {modal?.type === "remove" && (

        <Modal
          key="remove-review"
          title="Remove This Review?"
          subtitle="Confirm this moderation action and provide a valid reason."
          onClose={handleCloseModal}
          busy={removing}
          danger
          footer={
            <>

              <button
                type="button"
                disabled={removing}
                onClick={handleCloseModal}
                className={SECONDARY_BUTTON}
              >
                Cancel
              </button>

              <button
                type="submit"
                form="remove-review-form"
                disabled={
                  removing ||
                  removalReason.trim().length < 3
                }
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >

                {removing ? (

                  <>

                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />

                    Removing...

                  </>

                ) : (

                  <>

                    <Icon
                      name="trash"
                      className="h-4 w-4"
                    />

                    Confirm Removal

                  </>

                )}

              </button>

            </>
          }
        >

          <form
            id="remove-review-form"
            onSubmit={handleRemoveReview}
            className="space-y-5"
            noValidate
          >

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

              <PersonInfo
                person={
                  modal.review.reviewer
                }
                fallback="Unknown Reviewer"
              />

              <div className="mt-4">

                <RatingStars
                  rating={modal.review.rating}
                />

              </div>

              <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-slate-700">

                {modal.review.comment ||
                  "No comment provided."}

              </p>

              <p className="mt-3 border-t border-slate-200 pt-3 text-xs font-semibold text-slate-600">

                Product:{" "}

                {modal.review.listing?.title ||
                  "Listing unavailable"}

              </p>

            </div>

            <div>

              <label
                htmlFor="removal-reason"
                className="mb-2 block text-sm font-bold text-slate-800"
              >
                Removal Reason

                <span className="ml-1 text-red-600">
                  *
                </span>

              </label>

              <textarea
                id="removal-reason"
                value={removalReason}
                onChange={(event) => {
                  setRemovalReason(
                    event.target.value
                  );

                  setRemoveError("");
                }}
                rows={5}
                required
                minLength={3}
                maxLength={500}
                disabled={removing}
                placeholder="Explain why this review violates marketplace guidelines..."
                className={`${FIELD_CLASS} min-h-32 resize-y`}
              />

              <div className="mt-2 flex justify-between gap-3 text-xs font-medium text-slate-600">

                <span>
                  Minimum 3 characters
                </span>

                <span>
                  {removalReason.length}/500
                </span>

              </div>

            </div>

            {removeError && (

              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >

                <Icon
                  name="alert"
                  className="mt-0.5 h-5 w-5 shrink-0"
                />

                <p>{removeError}</p>

              </div>

            )}

            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">

              <div className="flex items-start gap-3">

                <Icon
                  name="alert"
                  className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
                />

                <div>

                  <p className="text-sm font-bold text-amber-900">
                    Important Information
                  </p>

                  <p className="mt-1 text-sm leading-6 text-amber-800">
                    This review will be marked as removed
                    and excluded from active rating statistics.
                    The review, removal reason and administrator
                    information will remain stored in the
                    database for moderation records.
                  </p>

                </div>

              </div>

            </div>

          </form>

        </Modal>

      )}

    </main>
  );
}

export default function AdminReviewsPage() {
  return (
    <RoleGuard requiredRole="admin">
      <AdminReviewsContent />
    </RoleGuard>
  );
}
