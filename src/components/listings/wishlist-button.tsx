"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  ArrowRight,
  Heart,
  LoaderCircle
} from "lucide-react";

import { apiRequest } from "@/lib/api-client";
import { showToast } from "@/lib/toast";

import {
  useAuth
} from "@/components/providers/auth-provider";

import {
  notifyWishlistChange,
  useWishlistSync
} from "@/hooks/use-wishlist-sync";

type WishlistResponse = {
  success: boolean;
  saved: boolean;
  message?: string;
};

type WishlistProps = {
  listingId: string;
};

function WishlistAction({
  listingId
}: WishlistProps) {
  const [saved, setSaved] = useState(false);

  const [loading, setLoading] = useState(true);

  const [allowed, setAllowed] = useState(false);

  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");

  const [requestKey, setRequestKey] = useState(0);

  useWishlistSync(setRequestKey);

  useEffect(() => {
    const controller = new AbortController();

    async function checkWishlist() {
      try {
        const result =
          await apiRequest<WishlistResponse>(
            `/buyer/wishlist/${listingId}`,
            {
              signal: controller.signal,
              cache: "no-store"
            }
          );

        if (controller.signal.aborted) {
          return;
        }

        if (
          !result.success ||
          typeof result.saved !== "boolean"
        ) {
          throw new Error(
            result.message ||
              "Unable to check wishlist."
          );
        }

        setAllowed(true);
        setSaved(result.saved);
        setError("");
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        const message =
          error instanceof Error
            ? error.message
            : "Unable to check wishlist.";

        setError(message);
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void checkWishlist();

    return () => controller.abort();
  }, [listingId, requestKey]);

  async function toggleWishlist() {
    if (busy || loading || !allowed) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      const result =
        await apiRequest<WishlistResponse>(
          `/buyer/wishlist/${listingId}`,
          {
            method: saved ? "DELETE" : "POST"
          }
        );

      if (
        !result.success ||
        typeof result.saved !== "boolean"
      ) {
        throw new Error(
          result.message ||
            "Unable to update wishlist."
        );
      }

      setSaved(result.saved);

      notifyWishlistChange();

      if (result.saved) {
        showToast.success(
          "Added to wishlist",
          "Product saved to your wishlist."
        );
      } else {
        showToast.success(
          "Removed from wishlist",
          "Product removed successfully."
        );
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unable to update wishlist.";

      setError(message);

      showToast.error(message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return (
      <div
        role="status"
        aria-label="Checking wishlist"
        className="mt-3 h-12 animate-pulse rounded-xl bg-slate-100"
      />
    );
  }

  if (!allowed) {
    return (
      <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
        <p className="text-xs leading-5 text-slate-500">
          {error ||
            "Wishlist is available to eligible buyer accounts."}
        </p>

        <button
          type="button"
          onClick={() => {
            setLoading(true);
            setError("");
            setRequestKey((value) => value + 1);
          }}
          className="mt-2 cursor-pointer text-xs font-bold text-[#075e46] hover:underline"
        >
          Retry wishlist
        </button>
      </div>
    );
  }

  return (
    <div className="mt-3">
      <button
        type="button"
        disabled={busy}
        aria-pressed={saved}
        aria-busy={busy}
        onClick={() => void toggleWishlist()}
        className={`flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border text-sm font-bold transition-all disabled:cursor-not-allowed disabled:opacity-60 ${
          saved
            ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
            : "border-[#075e46]/20 bg-white text-[#075e46] hover:bg-[#e8fff2]"
        }`}
      >
        {busy ? (
          <LoaderCircle className="h-5 w-5 animate-spin" />
        ) : (
          <Heart
            className="h-5 w-5"
            fill={saved ? "currentColor" : "none"}
            strokeWidth={1.8}
          />
        )}

        {busy
          ? "Updating..."
          : saved
            ? "Remove from Wishlist"
            : "Save to Wishlist"}
      </button>

      {error && (
        <p
          role="alert"
          className="mt-2 text-center text-xs text-red-600"
        >
          {error}
        </p>
      )}

      {saved && (
        <Link
          href="/dashboard/user/wishlist"
          className="mt-3 flex items-center justify-center gap-1.5 text-xs font-bold text-[#075e46] hover:underline"
        >
          View My Wishlist

          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}

export default function WishlistButton({
  listingId
}: WishlistProps) {
  const {
    data: session,
    isPending
  } = useAuth();

  if (isPending) {
    return null;
  }

  if (!session?.user) {
    return (
      <Link
        href="/login"
        className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#075e46]/20 bg-white text-sm font-bold text-[#075e46] transition hover:bg-[#e8fff2]"
      >
        <Heart className="h-5 w-5" />

        Login to Save Product
      </Link>
    );
  }

  const user = session.user as typeof session.user & {
    role?: string;
  };

  if (user.role && user.role !== "user") {
    return null;
  }

  return (
    <WishlistAction
      key={`${user.id}-${listingId}`}
      listingId={listingId}
    />
  );
}