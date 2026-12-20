"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";

type MarketplaceUser = {
  role?: "admin" | "user" | "seller";
  sellerStatus?: string;
};

function getSellingPath(user?: MarketplaceUser) {
  if (!user) {
    return "/register?type=sell";
  }

  if (user.role === "admin") {
    return "/dashboard/admin";
  }

  if (user.role === "seller") {
    return user.sellerStatus === "approved"
      ? "/dashboard/seller/listings/create"
      : "/dashboard/seller/pending";
  }

  if (user.role === "user") {
    return "/dashboard/user/become-seller";
  }

  return "/login";
}

export default function HeroActions() {
  const { data, isPending, error } = useAuth();

  const user = data?.user as
    | MarketplaceUser
    | undefined;

  const sellingPath = error
    ? "/login"
    : getSellingPath(user);

  return (
    <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
      {isPending ? (
        <div
          role="status"
          aria-label="Loading selling options"
          className="h-12 w-full animate-pulse rounded-xl bg-emerald-100 sm:h-13 sm:w-44"
        />
      ) : (
        <Link
          href={sellingPath}
          className="group inline-flex h-12 items-center justify-center gap-3 rounded-xl bg-[#075e46] px-7 text-sm font-bold text-white shadow-lg shadow-[#075e46]/15 transition-all duration-300 hover:-translate-y-1 hover:bg-[#064c39] hover:shadow-xl hover:shadow-[#075e46]/20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#075e46] active:translate-y-0 sm:h-13"
        >
          Start Selling

          <ArrowRight
            className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1"
            strokeWidth={2}
          />
        </Link>
      )}

      <Link
        href="/listings"
        className="group inline-flex h-12 items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white px-7 text-sm font-bold text-slate-700 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#075e46] hover:bg-[#e8fff2] hover:text-[#075e46] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#075e46] active:translate-y-0 sm:h-13"
      >
        Explore Listings

        <ArrowRight
          className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1"
          strokeWidth={2}
        />
      </Link>
    </div>
  );
}