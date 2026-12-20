import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  House,
  LockKeyhole,
  ShieldAlert,
  ShieldCheck
} from "lucide-react";

export const metadata: Metadata = {
  title: "Access Denied | Bechedaw.com",
  description:
    "You do not have permission to access this page.",
  robots: {
    index: false,
    follow: false
  }
};

export default function UnauthorizedPage() {
  return (
    <main className="relative isolate flex min-h-[75vh] items-center justify-center overflow-hidden bg-[#f7faf8] px-5 py-20 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 -top-40 -z-10 h-[450px] w-[450px] rounded-full bg-emerald-100/60 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -right-40 -z-10 h-[450px] w-[450px] rounded-full bg-emerald-100/50 blur-3xl"
      />

      <section className="mx-auto flex w-full max-w-3xl flex-col items-center text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-5 py-2.5 shadow-sm">
          <span className="h-2 w-2 rounded-full bg-[#075e46]" />

          <span className="text-xs font-bold tracking-[0.18em] text-[#075e46]">
            ERROR 403
          </span>
        </div>

        <div
          aria-hidden="true"
          className="relative mt-10 flex h-44 w-full max-w-lg items-center justify-center gap-3 sm:h-60 sm:gap-6"
        >
          <div className="absolute left-1/2 top-1/2 -z-10 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-100/70 sm:h-64 sm:w-64" />

          <div className="absolute left-1/2 top-1/2 -z-10 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-emerald-200 sm:h-72 sm:w-72" />

          <span className="text-[90px] leading-none font-black tracking-tighter text-[#075e46] sm:text-[160px]">
            4
          </span>

          <div className="relative flex h-24 w-24 shrink-0 -rotate-6 items-center justify-center rounded-[28px] border border-emerald-50 bg-white shadow-xl shadow-emerald-900/10 sm:h-40 sm:w-40 sm:rounded-[40px]">
            <div className="flex h-[76%] w-[76%] rotate-6 items-center justify-center rounded-[22px] bg-[#e8fff2] sm:rounded-[30px]">
              <LockKeyhole
                strokeWidth={1.7}
                className="h-11 w-11 text-[#075e46] sm:h-16 sm:w-16"
              />
            </div>

            <div className="absolute -right-2 -bottom-2 flex h-10 w-10 rotate-6 items-center justify-center rounded-full border-4 border-white bg-[#075e46] shadow-md sm:h-14 sm:w-14">
              <ShieldAlert className="h-5 w-5 text-white sm:h-7 sm:w-7" />
            </div>
          </div>

          <span className="text-[90px] leading-none font-black tracking-tighter text-[#075e46] sm:text-[160px]">
            3
          </span>

          <div className="absolute top-0 left-4 flex h-10 w-10 -rotate-12 items-center justify-center rounded-2xl border border-amber-100 bg-amber-50 shadow-sm sm:h-12 sm:w-12">
            <ShieldAlert className="h-5 w-5 text-amber-600" />
          </div>

          <div className="absolute right-4 bottom-0 flex h-10 w-10 rotate-12 items-center justify-center rounded-2xl border border-emerald-100 bg-white shadow-sm sm:h-12 sm:w-12">
            <ShieldCheck className="h-5 w-5 text-[#075e46]" />
          </div>
        </div>

        <h1 className="mt-12 text-3xl leading-tight font-extrabold tracking-tight text-[#172033] sm:text-5xl">
          You don&apos;t have
          <span className="block text-[#075e46]">
            access to this page.
          </span>
        </h1>

        <p className="mt-5 max-w-lg text-sm leading-7 text-slate-600 sm:text-base">
          Your current account does not have permission to
          view this page. Please use an account with the
          required permissions or return to the marketplace.
        </p>

        <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <Link
            href="/"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#075e46] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/10 transition-colors hover:bg-[#064b39] sm:w-auto"
          >
            <House className="h-4 w-4" />
            Back to Home
          </Link>

          <Link
            href="/listings"
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition-colors hover:border-emerald-200 hover:bg-emerald-50 hover:text-[#075e46] sm:w-auto"
          >
            Browse Listings
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <Link
          href="/contact"
          className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-[#075e46] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Contact support
        </Link>
      </section>
    </main>
  );
}