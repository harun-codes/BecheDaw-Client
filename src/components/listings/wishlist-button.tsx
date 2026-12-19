
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api-client";
import { useAuth } from "@/components/providers/auth-provider";

type WishlistResponse = {
  success: boolean;
  saved: boolean;
  message?: string;
};

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
    </svg>
  );
}

function WishlistAction({ listingId }: { listingId: string }) {
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [requestKey, setRequestKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function checkWishlist() {
      try {
        const result = await apiRequest<WishlistResponse>(
          `/buyer/wishlist/${listingId}`,
          { signal: controller.signal }
        );

        if (controller.signal.aborted) return;

        if (result.success) {
          setAllowed(true);
          setSaved(result.saved);
          setError("");
        } else {
          setError(result.message || "Unable to check wishlist");
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to check wishlist"
          );
        }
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
    if (busy || loading) return;

    setBusy(true);
    setError("");
    setFeedback("");

    try {
      const result = await apiRequest<WishlistResponse>(
        `/buyer/wishlist/${listingId}`,
        {
          method: saved ? "DELETE" : "POST"
        }
      );

      if (!result.success) {
        throw new Error(result.message || "Unable to update wishlist");
      }

      setSaved(result.saved);
      setFeedback(
        result.saved
          ? "Product saved to your wishlist."
          : "Product removed from your wishlist."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update wishlist"
      );
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <div className="mt-3 h-12 animate-pulse rounded-xl bg-slate-100" />;
  }

  if (!allowed) {
    return (
      <div className="mt-3">
        <p className="text-xs text-slate-500">
          Wishlist is available to eligible buyer accounts.
        </p>

        {error && (
          <button
            type="button"
            onClick={() => {
              setLoading(true);
              setRequestKey((value) => value + 1);
            }}
            className="mt-2 text-xs font-bold text-[#075e46] hover:underline"
          >
            Retry wishlist
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="mt-3">
      <button
        type="button"
        disabled={busy}
        aria-pressed={saved}
        onClick={() => void toggleWishlist()}
        className={`flex h-12 w-full items-center justify-center gap-2 rounded-xl border text-sm font-bold transition disabled:opacity-60 ${
          saved
            ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
            : "border-[#075e46]/20 bg-white text-[#075e46] hover:bg-[#e8fff2]"
        }`}
      >
        <HeartIcon filled={saved} />

        {busy
          ? "Updating..."
          : saved
            ? "Remove from Wishlist"
            : "Save to Wishlist"}
      </button>

      {error && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {error}
        </p>
      )}

      {feedback && (
        <p role="status" className="mt-2 text-center text-xs font-medium text-[#075e46]">
          {feedback}
        </p>
      )}

      {saved && (
        <Link
          href="/dashboard/user/wishlist"
          className="mt-3 block text-center text-xs font-bold text-[#075e46] hover:underline"
        >
          View My Wishlist →
        </Link>
      )}
    </div>
  );
}

export default function WishlistButton({
  listingId
}: {
  listingId: string;
}) {
  const { data: session, isPending } = useAuth();

  if (isPending) return null;

  if (!session?.user) {
    return (
      <Link
        href="/login"
        className="mt-3 flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#075e46]/20 bg-white text-sm font-bold text-[#075e46] hover:bg-[#e8fff2]"
      >
        <HeartIcon filled={false} />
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
