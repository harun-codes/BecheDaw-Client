
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api"
).replace(/\/$/, "");

const REVIEW_API_PATH =
  process.env.NEXT_PUBLIC_PUBLIC_REVIEWS_PATH?.trim() ?? "";

type CategoryInfo =
  | string
  | {
      name?: string;
    }
  | null;

type ListingImage =
  | string
  | {
      url?: string;
    };

type Listing = {
  _id: string;
  title: string;
  description?: string;
  images?: ListingImage[];
  price: number | string;
  category?: CategoryInfo;
  condition?: string;
  location?: string;
  isFeatured?: boolean;
};

type ListingResponse = {
  success: boolean;
  count?: number;
  listings?: Listing[];
  message?: string;
};

const conditionLabels: Record<string, string> = {
  new: "Brand New",
  "like-new": "Like New",
  used: "Used",
  refurbished: "Refurbished"
};

function formatPrice(price: number | string) {
  const amount = Number(price);

  if (!Number.isFinite(amount) || amount < 0) {
    return "Price unavailable";
  }

  return `BDT ${new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 0
  }).format(amount)}`;
}

function getCategoryName(category?: CategoryInfo) {
  if (typeof category === "string") {
    return category;
  }

  return category?.name || "Marketplace";
}

function getListingImage(images?: ListingImage[]) {
  const firstImage = images?.[0];

  if (typeof firstImage === "string") {
    return firstImage;
  }

  return firstImage?.url || "";
}

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function FeaturedSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">

      <div className="aspect-[4/3] animate-pulse bg-slate-200" />

      <div className="space-y-4 p-5">

        <div className="flex justify-between gap-3">
          <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />
        </div>

        <div className="h-6 w-4/5 animate-pulse rounded bg-slate-200" />

        <div className="h-4 w-full animate-pulse rounded bg-slate-100" />

        <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />

        <div className="h-11 animate-pulse rounded-xl bg-slate-100" />

      </div>

    </div>
  );
}

function FeaturedListingCard({
  listing,
  index
}: {
  listing: Listing;
  index: number;
}) {
  const [imageFailed, setImageFailed] = useState(false);

  const imageUrl = getListingImage(listing.images);

  const condition =
    conditionLabels[listing.condition ?? ""] ?? "Pre-owned";

  const category = getCategoryName(listing.category);

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: 0.35,
        delay: Math.min(index * 0.06, 0.3)
      }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-[#075e46]/30 hover:shadow-xl hover:shadow-[#075e46]/10"
    >

      <Link
        href={`/listings/${encodeURIComponent(listing._id)}`}
        className="relative h-44 overflow-hidden bg-[#e8fff2] sm:h-52"
        aria-label={`View ${listing.title}`}
      >

        {imageUrl && !imageFailed ? (
          <img
            src={imageUrl}
            alt={listing.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#e8fff2] to-[#c8e9d9]">
            <span className="text-6xl font-extrabold text-[#075e46]/30">
              {listing.title.charAt(0).toUpperCase()}
            </span>
          </div>
        )}

        <span className="absolute left-4 top-4 rounded-full bg-[#075e46] px-3 py-1.5 text-xs font-bold text-white shadow-md">
          Featured
        </span>

        <span className="absolute right-4 top-4 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#075e46] shadow-md">
          {condition}
        </span>

      </Link>

      <div className="flex flex-1 flex-col p-5">

        <div className="flex items-center justify-between gap-3">

          <span className="truncate rounded-full bg-[#e8fff2] px-3 py-1.5 text-xs font-bold text-[#075e46]">
            {category}
          </span>

          <span className="shrink-0 text-sm font-extrabold text-[#075e46]">
            {formatPrice(listing.price)}
          </span>

        </div>

        <Link
          href={`/listings/${encodeURIComponent(listing._id)}`}
          className="mt-4"
        >
          <h3 className="line-clamp-2 min-h-14 text-base font-bold leading-6 text-slate-900 transition-colors group-hover:text-[#075e46]">
            {listing.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-6 text-slate-600">
          {listing.description?.trim() ||
            "Discover this product from our community marketplace."}
        </p>

        <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-sm text-slate-500">

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-4 w-4 shrink-0 text-[#075e46]"
            aria-hidden="true"
          >
            <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
            <circle cx="12" cy="10" r="2.5" />
          </svg>

          <span className="truncate">
            {listing.location?.trim() || "Location not specified"}
          </span>

        </div>

        <Link
          href={`/listings/${encodeURIComponent(listing._id)}`}
          className="mt-auto flex h-11 items-center justify-center gap-2 rounded-xl bg-[#e8fff2] px-4 text-sm font-bold text-[#075e46] transition hover:bg-[#075e46] hover:text-white"
        >
          View Details
          <ArrowIcon />
        </Link>

      </div>

    </motion.article>
  );
}

export function FeaturedListings() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const loadListings = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/listings?featured=true&limit=6&page=1&sort=newest`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
            headers: {
              Accept: "application/json"
            }
          }
        );

        const result = await response.json().catch(() => null) as
          | ListingResponse
          | null;

        if (!response.ok || !result?.success) {
          throw new Error(
            result?.message || "Unable to load featured listings."
          );
        }

        const validListings = Array.isArray(result.listings)
          ? result.listings.filter(
              (listing) =>
                typeof listing?._id === "string" &&
                typeof listing?.title === "string"
            )
          : [];

        setListings(validListings);

        setError("");
      } catch (err) {
        if (controller.signal.aborted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading listings."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadListings();

    return () => {
      controller.abort();
    };
  }, [requestKey]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setRequestKey((current) => current + 1);
  };

  return (
    <section
      id="featured-listings"
      className="bg-white py-16 sm:py-20 lg:py-24"
    >

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <div className="mb-10 flex flex-col justify-between gap-5 sm:mb-12 sm:flex-row sm:items-end">

          <div className="max-w-2xl">

            <span className="inline-flex items-center gap-2 rounded-full border border-[#cce8da] bg-[#e8fff2] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#075e46]">
              <span className="h-2 w-2 rounded-full bg-[#075e46]" />
              Handpicked Finds
            </span>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Featured{" "}
              <span className="text-[#075e46]">
                Listings
              </span>
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">
              Explore selected products from our community
              sellers and discover something worth taking home.
            </p>

          </div>

          <Link
            href="/listings"
            className="inline-flex w-fit h-12 items-center justify-center gap-2 rounded-xl border border-[#075e46]/20 bg-white px-5 text-sm font-bold text-[#075e46] transition hover:bg-[#075e46] hover:text-white"
          >
            Browse All Listings
            <ArrowIcon />
          </Link>

        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center"
          >

            <h3 className="font-extrabold text-red-800">
              Unable to Load Featured Listings
            </h3>

            <p className="mt-2 text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={handleRetry}
              className="mt-5 rounded-xl bg-[#075e46] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#064b39]"
            >
              Try Again
            </button>

          </div>
        )}

        {!error && loading && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <FeaturedSkeleton key={index} />
            ))}
          </div>
        )}

        {!error && !loading && listings.length === 0 && (
          <div className="rounded-3xl border border-dashed border-[#b9ddce] bg-[#f7faf8] px-6 py-16 text-center">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e8fff2] text-2xl font-extrabold text-[#075e46]">
              B
            </div>

            <h3 className="mt-5 text-xl font-extrabold text-slate-900">
              No Featured Listings Yet
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-600">
              Featured products will appear here when
              approved listings are selected by the marketplace.
            </p>

            <Link
              href="/listings"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-[#075e46] px-6 text-sm font-bold text-white transition hover:bg-[#064b39]"
            >
              Explore All Listings
            </Link>

          </div>
        )}

        {!error && !loading && listings.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            {listings.map((listing, index) => (
              <FeaturedListingCard
                key={listing._id}
                listing={listing}
                index={index}
              />
            ))}

          </div>
        )}

      </div>
    </section>
  );
}

type StepIconName =
  | "account"
  | "browse"
  | "payment"
  | "review";

function StepIcon({
  name
}: {
  name: StepIconName;
}) {
  if (name === "account") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-7 w-7"
        aria-hidden="true"
      >
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21c0-4 3.5-7 8-7s8 3 8 7" />
      </svg>
    );
  }

  if (name === "browse") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-7 w-7"
        aria-hidden="true"
      >
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="m3 15 5-5 4 4 3-3 6 6" />
        <circle cx="16" cy="8" r="1.5" />
      </svg>
    );
  }

  if (name === "payment") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-7 w-7"
        aria-hidden="true"
      >
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 10h18" />
        <path d="M7 15h4" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-7 w-7"
      aria-hidden="true"
    >
      <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
    </svg>
  );
}

const howSteps: {
  number: string;
  title: string;
  description: string;
  icon: StepIconName;
}[] = [
  {
    number: "01",
    title: "Create Your Account",
    description:
      "Join Bechedaw as a Buyer or Seller and set up your marketplace account.",
    icon: "account"
  },
  {
    number: "02",
    title: "List or Browse Products",
    description:
      "Sellers can list their products after approval, while buyers explore available listings.",
    icon: "browse"
  },
  {
    number: "03",
    title: "Complete Your Transaction",
    description:
      "Review product information, confirm the purchase details and follow the available transaction process.",
    icon: "payment"
  },
  {
    number: "04",
    title: "Receive and Review",
    description:
      "Receive your product and share your experience by leaving a review after delivery.",
    icon: "review"
  }
];

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="bg-[#f7faf8] py-16 sm:py-20 lg:py-24"
    >

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="mx-auto mb-12 max-w-2xl text-center"
        >

          <span className="inline-flex rounded-full border border-[#cce8da] bg-[#e8fff2] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#075e46]">
            Simple Marketplace Experience
          </span>

          <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            How Bechedaw{" "}
            <span className="text-[#075e46]">
              Works
            </span>
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
            A simple journey from creating an account
            to discovering products and connecting
            with your community.
          </p>

        </motion.div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {howSteps.map((step, index) => (
            <motion.article
              key={step.number}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.4,
                delay: index * 0.08
              }}
              className="relative rounded-2xl border border-[#dcebe2] bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#075e46]/30 hover:shadow-lg hover:shadow-[#075e46]/5"
            >

              <div className="flex items-center justify-between">

                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e8fff2] text-[#075e46]">
                  <StepIcon name={step.icon} />
                </span>

                <span className="text-3xl font-extrabold text-[#075e46]/15">
                  {step.number}
                </span>

              </div>

              <h3 className="mt-7 text-lg font-extrabold text-slate-900">
                {step.title}
              </h3>

              <p className="mt-3 text-sm leading-7 text-slate-600">
                {step.description}
              </p>

            </motion.article>
          ))}

        </div>

      </div>
    </section>
  );
}

const benefits = [
  {
    number: "01",
    title: "Verified Sellers",
    description:
      "Seller applications go through an admin approval process before sellers can access listing features."
  },
  {
    number: "02",
    title: "Moderated Listings",
    description:
      "Product listings are reviewed before approval and publication in the public marketplace."
  },
  {
    number: "03",
    title: "Secure Payments",
    description:
      "The platform is designed for verified online transactions. Payment gateway integration is part of the upcoming development stage."
  },
  {
    number: "04",
    title: "Community Reviews",
    description:
      "Order-based reviews are designed to help buyers share genuine experiences and support seller accountability."
  },
  {
    number: "05",
    title: "AI Shopping Assistant",
    description:
      "The planned Bechedaw Assistant will help users discover relevant products using actual marketplace listings."
  }
];

export function WhyChooseSection() {
  return (
    <section className="bg-white py-16 sm:py-20 lg:py-24">

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-16">

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
            className="lg:sticky lg:top-28"
          >

            <span className="inline-flex rounded-full border border-[#cce8da] bg-[#e8fff2] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#075e46]">
              The Bechedaw Difference
            </span>

            <h2 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">
              Why Choose{" "}
              <span className="text-[#075e46]">
                Bechedaw.com?
              </span>
            </h2>

            <p className="mt-5 text-base leading-8 text-slate-600">
              A marketplace should be more than a place
              to post products. We are building an
              organized experience around seller
              verification, listing moderation,
              community trust and easier discovery.
            </p>

            <Link
              href="/about"
              className="mt-8 inline-flex h-12 items-center gap-3 rounded-xl bg-[#075e46] px-6 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#064b39]"
            >
              Learn About Us
              <ArrowIcon />
            </Link>

          </motion.div>

          <div className="space-y-4">

            {benefits.map((benefit, index) => (
              <motion.article
                key={benefit.number}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{
                  duration: 0.35,
                  delay: index * 0.07
                }}
                className="group flex gap-5 rounded-2xl border border-slate-200 bg-white p-5 transition duration-300 hover:border-[#075e46]/30 hover:bg-[#f7faf8] hover:shadow-md sm:p-6"
              >

                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e8fff2] text-sm font-extrabold text-[#075e46] transition group-hover:bg-[#075e46] group-hover:text-white">
                  {benefit.number}
                </span>

                <div>
                  <h3 className="text-base font-extrabold text-slate-900 transition-colors group-hover:text-[#075e46] sm:text-lg">
                    {benefit.title}
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-slate-600">
                    {benefit.description}
                  </p>
                </div>

              </motion.article>
            ))}

          </div>

        </div>

      </div>
    </section>
  );
}

type RawReview = {
  _id?: string;
  comment?: string;
  rating?: number | string;
  reviewerName?: string;
  reviewer?: {
    name?: string;
  };
  user?: {
    name?: string;
  };
};

type ReviewResponse = {
  success?: boolean;
  reviews?: RawReview[];
  data?: RawReview[];
};

type Testimonial = {
  id: string;
  name: string;
  comment: string;
  rating: number;
};

export function TestimonialsSection() {
  const [reviews, setReviews] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(Boolean(REVIEW_API_PATH));

  useEffect(() => {
    if (!REVIEW_API_PATH) return;

    const controller = new AbortController();

    const endpoint = /^https?:\/\//i.test(REVIEW_API_PATH)
      ? REVIEW_API_PATH
      : `${API_BASE_URL}${
          REVIEW_API_PATH.startsWith("/")
            ? ""
            : "/"
        }${REVIEW_API_PATH}`;

    const loadReviews = async () => {
      try {
        const response = await fetch(endpoint, {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
          headers: {
            Accept: "application/json"
          }
        });

        const result = await response.json().catch(() => null) as
          | ReviewResponse
          | null;

        if (!response.ok || !result?.success) {
          throw new Error("Unable to retrieve reviews.");
        }

        const rawReviews = Array.isArray(result.reviews)
          ? result.reviews
          : Array.isArray(result.data)
            ? result.data
            : [];

        const validReviews = rawReviews.flatMap(
          (review, index) => {
            const comment = review.comment?.trim() ?? "";
            const rating = Number(review.rating);

            if (
              !comment ||
              !Number.isFinite(rating) ||
              rating < 1 ||
              rating > 5
            ) {
              return [];
            }

            return [{
              id: review._id || `review-${index}`,
              name:
                review.reviewerName?.trim() ||
                review.reviewer?.name?.trim() ||
                review.user?.name?.trim() ||
                "Community Member",
              comment,
              rating
            }];
          }
        );

        setReviews(validReviews);
      } catch {
        if (!controller.signal.aborted) {
          setReviews([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadReviews();

    return () => {
      controller.abort();
    };
  }, []);

  if (!REVIEW_API_PATH || (!loading && reviews.length === 0)) {
    return null;
  }

  return (
    <section className="bg-[#f7faf8] py-16 sm:py-20">

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        <div className="mx-auto mb-12 max-w-2xl text-center">

          <span className="inline-flex rounded-full border border-[#cce8da] bg-[#e8fff2] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#075e46]">
            Community Feedback
          </span>

          <h2 className="mt-4 text-3xl font-extrabold text-slate-900 sm:text-4xl">
            What Our Community Says
          </h2>

          <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
            Experiences and feedback shared by our marketplace community.
          </p>

        </div>

        {loading ? (
          <div className="grid gap-5 md:grid-cols-3">

            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-48 animate-pulse rounded-2xl bg-slate-200"
              />
            ))}

          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">

            {reviews.map((review, index) => (
              <motion.article
                key={review.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.35,
                  delay: index * 0.08
                }}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >

                <div
                  className="flex gap-1 text-lg text-amber-500"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }).map((_, starIndex) => (
                    <span key={starIndex}>
                      {starIndex < review.rating ? "★" : "☆"}
                    </span>
                  ))}
                </div>

                <p className="mt-5 text-sm leading-7 text-slate-600">
                  &ldquo;{review.comment}&rdquo;
                </p>

                <div className="mt-6 border-t border-slate-100 pt-4">

                  <p className="font-bold text-slate-900">
                    {review.name}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    Bechedaw Community Member
                  </p>

                </div>

              </motion.article>
            ))}

          </div>
        )}

      </div>
    </section>
  );
}

export function SellCTASection() {
  return (
    <section className="bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8">

      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[#075e46] px-6 py-14 shadow-xl shadow-[#075e46]/15 sm:px-12 sm:py-16 lg:px-16">

        <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full border border-white/10" />
        <div className="absolute -right-8 -top-12 h-52 w-52 rounded-full border border-white/10" />

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center"
        >

          <div className="max-w-2xl">

            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#c8f5dc]">
              Become a Community Seller
            </span>

            <h2 className="mt-5 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
              Have something to sell?
              <span className="block text-[#a6e6c8]">
                Give it a new home.
              </span>
            </h2>

            <p className="mt-5 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
              Turn your unused products into valuable
              finds for someone else. Join Bechedaw and
              connect with your local marketplace community.
            </p>

          </div>

          <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row lg:flex-col">

            <Link
              href="/register?type=sell"
              className="inline-flex h-13 items-center justify-center gap-3 rounded-xl bg-white px-7 py-3 text-sm font-extrabold text-[#075e46] transition hover:-translate-y-1 hover:bg-[#e8fff2]"
            >
              Start Selling
              <ArrowIcon />
            </Link>

            <Link
              href="/listings"
              className="inline-flex h-13 items-center justify-center rounded-xl border border-white/30 px-7 py-3 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Explore Marketplace
            </Link>

          </div>

        </motion.div>

      </div>

    </section>
  );
}
