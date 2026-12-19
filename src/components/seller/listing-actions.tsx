"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { apiRequest } from "@/lib/api-client";

import {
  primaryButton,
  secondaryButton
} from "@/components/buyer/buyer-ui";

type Props = {
  id: string;
  title: string;
  status: string;
  onDeleted: () => void;
};

export default function ListingActions({
  id,
  title,
  status,
  onDeleted
}: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const canEdit = [
    "active", "approved", "pending", "rejected"
  ].includes(status);

  async function deleteListing() {
    if (deleting) return;

    setDeleting(true);
    setError("");

    try {
      const result = await apiRequest<{
        success: boolean;
        message?: string;
      }>(`/seller/listings/${id}`, {
        method: "DELETE"
      });

      if (!result.success) {
        throw new Error(result.message || "Unable to remove listing");
      }

      dialog.current?.close();
      onDeleted();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to remove listing"
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">

        {["active", "approved"].includes(status) && (
          <Link
            href={`/listings/${id}`}
            className="rounded-lg bg-[#e8fff2] px-3 py-2 text-xs font-bold text-[#075e46] hover:bg-[#075e46] hover:text-white"
          >
            View
          </Link>
        )}

        {canEdit && (
          <Link
            href={`/dashboard/seller/listings/${id}/edit`}
            className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100"
          >
            Edit
          </Link>
        )}

        <button
          type="button"
          onClick={() => {
            setError("");
            dialog.current?.showModal();
          }}
          className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-700 hover:bg-red-100"
        >
          Delete
        </button>
      </div>

      <dialog
        ref={dialog}
        aria-label="Delete listing confirmation"
        onCancel={(event) => {
          if (deleting) event.preventDefault();
        }}
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl bg-white p-6 shadow-2xl backdrop:bg-black/50"
      >
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-red-600">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-8 w-8"
            >
              <path d="M3 6h18 M9 6V3h6v3 M5 6l1 15h12l1-15 M10 10v7 M14 10v7" />
            </svg>
          </div>

          <h3 className="mt-5 text-xl font-extrabold text-slate-900">
            Delete Listing?
          </h3>

          <p className="mt-3 break-words text-sm font-semibold text-slate-700">
            {title}
          </p>

          <p className="mt-3 text-sm leading-6 text-slate-500">
            This product will be removed from the marketplace.
            Previous order records will be preserved.
          </p>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={deleting}
            onClick={() => dialog.current?.close()}
            className={secondaryButton}
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={deleting}
            onClick={() => void deleteListing()}
            className={`${primaryButton} !bg-red-600 hover:!bg-red-700`}
          >
            {deleting ? "Deleting..." : "Delete Listing"}
          </button>
        </div>
      </dialog>
    </>
  );
}