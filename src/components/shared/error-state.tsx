"use client";

import Link from "next/link";

import {
  AlertTriangle,
  RefreshCw,
  ArrowLeft,
  Headphones
} from "lucide-react";

interface ErrorStateProps {
  title: string;
  description: string;
  onRetry: () => void;
  digest?: string;
}

export default function ErrorState({
  title,
  description,
  onRetry,
  digest
}: ErrorStateProps) {
  return (
    <section className="relative flex min-h-[70vh] items-center justify-center overflow-hidden bg-[#f7faf8] px-5 py-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-96 w-96 rounded-full bg-emerald-100/50 blur-3xl"
      />

      <div
        role="alert"
        className="relative w-full max-w-lg rounded-[28px] border border-slate-200 bg-white p-6 text-center shadow-[0_20px_60px_rgba(7,94,70,0.08)] sm:p-10"
      >
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-amber-50">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-600">
            <AlertTriangle
              size={29}
              strokeWidth={1.8}
            />
          </div>
        </div>

        <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#075e46]">
          Bechedaw.com
        </span>

        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#172033] sm:text-3xl">
          {title}
        </h1>

        <p className="mt-4 text-sm leading-7 text-slate-500 sm:text-base">
          {description}
        </p>

        {digest && (
          <p className="mt-4 break-all text-xs text-slate-400">
            Reference ID — {digest}
          </p>
        )}

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onRetry}
            className="flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#075e46] px-5 py-3 font-semibold text-white transition-colors hover:bg-[#064b39]"
          >
            <RefreshCw size={18} />
            Try Again
          </button>

          <Link
            href="/"
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 font-semibold text-[#172033] transition-colors hover:bg-[#e8fff2]"
          >
            <ArrowLeft size={18} />
            Back to Home
          </Link>
        </div>

        <Link
          href="/contact"
          className="mt-7 inline-flex items-center gap-2 text-sm font-medium text-[#075e46] hover:underline"
        >
          <Headphones size={16} />
          Contact Support
        </Link>
      </div>
    </section>
  );
}