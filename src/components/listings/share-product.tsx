"use client";

import { useState } from "react";
import {
  Share2,
  Copy,
  Check,
  MessageCircle,
  X
} from "lucide-react";

type ShareProductProps = {
  title: string;
};

export default function ShareProduct({
  title
}: ShareProductProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const getUrl = () =>
    `${window.location.origin}${window.location.pathname}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(getUrl());

      setCopied(true);
      setError("");

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError("Unable to copy the product link.");
    }
  }

  function shareFacebook() {
    const url = encodeURIComponent(getUrl());

    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function shareWhatsApp() {
    const text = encodeURIComponent(
      `${title}\n${getUrl()}`
    );

    window.open(
      `https://wa.me/?text=${text}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition-colors hover:border-emerald-300 hover:bg-[#e8fff2] hover:text-[#075e46]"
      >
        <Share2 size={19} />
        Share Product
      </button>

      {open && (
        <div className="mt-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800">
              Share this product
            </h3>

            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close sharing options"
              className="cursor-pointer rounded-lg p-1 text-slate-500 hover:bg-slate-200"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={copyLink}
              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-1 py-4 text-xs font-semibold text-[#075e46] transition hover:bg-emerald-50"
            >
              {copied ? (
                <Check size={22} />
              ) : (
                <Copy size={22} />
              )}

              <span aria-live="polite">
                {copied ? "Copied!" : "Copy Link"}
              </span>
            </button>

            <button
              type="button"
              onClick={shareFacebook}
              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-blue-100 bg-white px-1 py-4 text-xs font-semibold text-blue-600 transition hover:bg-blue-50"
            >
              <Share2 size={22} />
              Facebook
            </button>

            <button
              type="button"
              onClick={shareWhatsApp}
              className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-green-100 bg-white px-1 py-4 text-xs font-semibold text-green-600 transition hover:bg-green-50"
            >
              <MessageCircle size={22} />
              WhatsApp
            </button>
          </div>

          {error && (
            <p role="alert" className="mt-3 text-xs text-red-600">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}