import Link from "next/link";

import {
  ArrowLeft,
  ArrowUpRight,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
  PackageOpen,
  MapPin
} from "lucide-react";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[78vh] items-center justify-center overflow-hidden bg-[#f7faf8] px-5 py-20 sm:px-8 lg:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-40 -top-40 h-[450px] w-[450px] rounded-full bg-emerald-100/40 blur-3xl" />

        <div className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-emerald-100/50 blur-3xl" />

        <div className="absolute left-1/2 top-1/2 h-[550px] w-[550px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/60 blur-3xl" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center text-center">
        <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-emerald-100 bg-white px-4 py-2 shadow-sm">
          <span className="flex h-2 w-2 rounded-full bg-[#075e46]" />

          <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#075e46]">
            Error 404
          </span>
        </div>

        <div
          aria-hidden="true"
          className="relative mb-8 flex w-full max-w-[560px] items-center justify-center"
        >
          <div className="absolute left-1/2 top-1/2 h-[190px] w-[190px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e8fff2] sm:h-[280px] sm:w-[280px]" />

          <div className="absolute left-1/2 top-1/2 h-[220px] w-[220px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-emerald-200 sm:h-[320px] sm:w-[320px]" />

          <div className="relative flex items-center justify-center gap-1 sm:gap-3">
            <span className="select-none text-[105px] font-black leading-none tracking-[-0.08em] text-[#075e46] sm:text-[165px] lg:text-[190px]">
              4
            </span>

            <div className="relative mx-2 flex h-[100px] w-[100px] items-center justify-center sm:h-[155px] sm:w-[155px] lg:h-[180px] lg:w-[180px]">
              <div className="absolute inset-0 rotate-[-8deg] rounded-[30px] border border-emerald-100 bg-white shadow-[0_20px_60px_rgba(7,94,70,0.12)] sm:rounded-[44px]" />

              <div className="relative flex h-[74px] w-[74px] items-center justify-center rounded-[23px] bg-[#e8fff2] sm:h-[115px] sm:w-[115px] sm:rounded-[32px] lg:h-[135px] lg:w-[135px]">
                <ShoppingBag
                  strokeWidth={1.5}
                  className="h-11 w-11 text-[#075e46] sm:h-16 sm:w-16 lg:h-20 lg:w-20"
                />

                <div className="absolute -bottom-2 -right-2 flex h-10 w-10 rotate-[-12deg] items-center justify-center rounded-full border-[4px] border-white bg-[#075e46] text-white shadow-lg sm:h-14 sm:w-14">
                  <Search
                    strokeWidth={2}
                    className="h-4 w-4 sm:h-6 sm:w-6"
                  />
                </div>
              </div>
            </div>

            <span className="select-none text-[105px] font-black leading-none tracking-[-0.08em] text-[#075e46] sm:text-[165px] lg:text-[190px]">
              4
            </span>
          </div>

          <div className="absolute left-[7%] top-[-12px] hidden rotate-[-15deg] items-center justify-center rounded-2xl border border-orange-100 bg-orange-50 p-3 text-orange-500 shadow-sm sm:flex">
            <Tag size={23} strokeWidth={1.7} />
          </div>

          <div className="absolute right-[6%] top-[-8px] hidden rotate-[12deg] items-center justify-center rounded-2xl border border-blue-100 bg-blue-50 p-3 text-blue-500 shadow-sm sm:flex">
            <PackageOpen
              size={24}
              strokeWidth={1.7}
            />
          </div>

          <div className="absolute bottom-[-15px] left-[13%] hidden rotate-[10deg] items-center justify-center rounded-2xl border border-emerald-100 bg-white p-3 text-[#075e46] shadow-sm sm:flex">
            <MapPin size={22} strokeWidth={1.7} />
          </div>

          <div className="absolute bottom-[-10px] right-[12%] hidden items-center justify-center rounded-2xl bg-[#e8fff2] p-3 text-[#075e46] motion-safe:animate-pulse sm:flex">
            <Sparkles size={24} strokeWidth={1.7} />
          </div>

          <span className="absolute left-[5%] top-1/2 h-2.5 w-2.5 rounded-full bg-emerald-300" />

          <span className="absolute right-[4%] top-[45%] h-2 w-2 rounded-full bg-orange-300" />

          <span className="absolute bottom-[-10px] left-[35%] h-2 w-2 rounded-full bg-emerald-200" />

          <span className="absolute right-[33%] top-[-24px] h-2.5 w-2.5 rounded-full bg-emerald-200 motion-safe:animate-bounce" />
        </div>

        <div className="mt-7 max-w-xl">
          <h1 className="text-[30px] font-extrabold leading-tight tracking-tight text-[#172033] sm:text-[42px] lg:text-[48px]">
            This page seems to have{" "}
            <span className="text-[#075e46]">
              gone missing.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-[480px] text-[15px] leading-7 text-slate-500 sm:text-base">
            The page you&apos;re looking for may have
            been moved, removed, or never existed.
            There are still plenty of great finds
            waiting for you on Bechedaw.
          </p>
        </div>

        <div className="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row sm:gap-4">
          <Link
            href="/"
            className="group inline-flex min-h-13 w-full items-center justify-center gap-2.5 rounded-xl bg-[#075e46] px-7 py-4 text-[15px] font-semibold text-white shadow-[0_8px_20px_rgba(7,94,70,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#064b39] hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#075e46] sm:w-auto"
          >
            <ArrowLeft
              size={18}
              className="transition-transform group-hover:-translate-x-1"
            />

            Back to Home
          </Link>

          <Link
            href="/listings"
            className="group inline-flex min-h-13 w-full items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-7 py-4 text-[15px] font-semibold text-[#172033] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-[#e8fff2] hover:text-[#075e46] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#075e46] sm:w-auto"
          >
            Browse Listings

            <ArrowUpRight
              size={18}
              className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        <div className="mt-10 flex items-center justify-center gap-3">
          <div className="h-px w-8 bg-slate-200" />

          <p className="text-sm text-slate-500">
            Need help?{" "}
            <Link
              href="/contact"
              className="font-semibold text-[#075e46] transition-colors hover:underline"
            >
              Contact us
            </Link>
          </p>

          <div className="h-px w-8 bg-slate-200" />
        </div>
      </div>
    </section>
  );
}