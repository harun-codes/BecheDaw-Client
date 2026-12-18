
import Link from "next/link";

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
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function SofaIllustration() {
  return (
    <svg
      viewBox="0 0 180 130"
      fill="none"
      className="w-full max-w-[190px]"
      aria-hidden="true"
    >
      <path
        d="M35 65V49c0-11 8-19 19-19h72c11 0 19 8 19 19v16"
        stroke="#76553D"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M25 70c0-9 7-16 16-16h98c9 0 16 7 16 16v31H25V70Z"
        fill="#B88761"
      />
      <path
        d="M40 70h100v24H40V70Z"
        fill="#D9B18D"
      />
      <path
        d="M25 83v25M155 83v25M42 101l-4 13M138 101l4 13"
        stroke="#76553D"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M86 70v24"
        stroke="#B88761"
        strokeWidth="3"
      />
      <path
        d="M54 54v14M126 54v14"
        stroke="#76553D"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LaptopIllustration() {
  return (
    <svg
      viewBox="0 0 100 80"
      fill="none"
      className="h-16 w-20"
      aria-hidden="true"
    >
      <rect
        x="20"
        y="12"
        width="60"
        height="43"
        rx="5"
        stroke="#45617E"
        strokeWidth="4"
      />
      <path
        d="M10 65h80l-7 7H17l-7-7Z"
        fill="#45617E"
      />
      <path
        d="M28 20h44v28H28V20Z"
        fill="#D9E8F5"
      />
      <path
        d="M42 60h16"
        stroke="#45617E"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CameraIllustration() {
  return (
    <svg
      viewBox="0 0 100 80"
      fill="none"
      className="h-16 w-20"
      aria-hidden="true"
    >
      <path
        d="M22 24h14l7-9h16l7 9h12a7 7 0 0 1 7 7v34a7 7 0 0 1-7 7H22a7 7 0 0 1-7-7V31a7 7 0 0 1 7-7Z"
        fill="#B77D94"
      />
      <circle
        cx="50"
        cy="45"
        r="17"
        fill="#F5E3EB"
        stroke="#86576A"
        strokeWidth="4"
      />
      <circle
        cx="50"
        cy="45"
        r="9"
        fill="#86576A"
      />
      <circle cx="72" cy="32" r="3" fill="white" />
    </svg>
  );
}

function FeatureIcon({
  type
}: {
  type: "discover" | "community" | "reuse";
}) {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e8fff2] text-[#075e46]">
      {type === "discover" && (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-6 w-6"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
          <path d="m8 11 2 2 4-4" />
        </svg>
      )}

      {type === "community" && (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-6 w-6"
        >
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M20 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      )}

      {type === "reuse" && (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-6 w-6"
        >
          <path d="m7 7 3-3 3 3" />
          <path d="M10 4v9a4 4 0 0 0 4 4h5" />
          <path d="m17 14 3 3-3 3" />
          <path d="M20 17h-5a4 4 0 0 1-4-4V7" />
        </svg>
      )}
    </span>
  );
}

function MarketplacePreview() {
  return (
    <div className="relative mx-auto w-full max-w-[550px]">
      <div className="absolute inset-4 rotate-3 rounded-[2rem] bg-[#dcefe5]" />

      <div className="relative overflow-hidden rounded-[1.75rem] border border-white bg-[#eef5f0] p-4 shadow-2xl shadow-[#075e46]/10 sm:p-6">

        <div className="flex items-center justify-between gap-3">

          <div className="flex items-center gap-2">

            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#075e46] text-sm font-bold text-white">
              B
            </span>

            <div>
              <p className="text-sm font-extrabold text-slate-800">
                Bechedaw
              </p>
              <p className="text-[9px] font-semibold tracking-widest text-slate-500">
                COMMUNITY MARKETPLACE
              </p>
            </div>

          </div>

          <span className="rounded-full bg-white px-3 py-1.5 text-[10px] font-bold text-[#075e46] shadow-sm sm:text-xs">
            Discover & Explore
          </span>

        </div>

        <div className="mt-5 grid grid-cols-[1.1fr_.9fr] gap-3 sm:gap-4">

          <div className="flex min-h-[230px] flex-col justify-between rounded-2xl bg-gradient-to-br from-[#f6e5d2] to-[#d9b18d] p-3 sm:p-4">

            <div>
              <span className="text-[9px] font-bold tracking-widest text-[#76553D] sm:text-[10px]">
                HOME & LIVING
              </span>
              <p className="mt-1 text-sm font-extrabold text-[#62432f] sm:text-base">
                Make your space special.
              </p>
            </div>

            <div className="flex flex-1 items-center justify-center py-3">
              <SofaIllustration />
            </div>

            <span className="text-[10px] font-semibold text-[#76553D]">
              Find something you love
            </span>

          </div>

          <div className="grid gap-3">

            <div className="flex min-h-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#dce9f6] to-[#b7cce0] p-3">

              <LaptopIllustration />

              <p className="mt-1 text-center text-xs font-extrabold text-[#344d68]">
                Tech & Gadgets
              </p>

            </div>

            <div className="flex min-h-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#f5e3eb] to-[#e5c4d2] p-3">

              <CameraIllustration />

              <p className="mt-1 text-center text-xs font-extrabold text-[#795065]">
                Everyday Finds
              </p>

            </div>

          </div>

        </div>

        <div className="mt-4 rounded-2xl bg-white p-4 shadow-sm">

          <p className="text-sm font-bold text-slate-800">
            One marketplace, endless possibilities.
          </p>

          <div className="mt-3 flex flex-wrap gap-2">

            {["Buy locally", "Sell simply", "Reuse more"].map((item) => (
              <span
                key={item}
                className="rounded-full bg-[#e8fff2] px-3 py-1.5 text-[10px] font-semibold text-[#075e46]"
              >
                {item}
              </span>
            ))}

          </div>

        </div>

      </div>

      <div className="absolute -right-2 top-20 hidden items-center gap-2 rounded-xl border border-slate-100 bg-white px-4 py-3 shadow-lg sm:flex">

        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#e8fff2] text-[#075e46]">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5"
          >
            <path d="m5 12 4 4L19 6" />
          </svg>
        </span>

        <div>
          <p className="text-xs font-bold text-slate-800">
            Community First
          </p>
          <p className="text-[10px] text-slate-500">
            Buy and sell together
          </p>
        </div>

      </div>

      <div className="absolute -bottom-4 -left-2 hidden rounded-xl border border-slate-100 bg-white px-4 py-3 shadow-lg sm:block">
        <p className="text-xs font-bold text-[#075e46]">
          Discover. Share. Reuse.
        </p>
        <p className="mt-1 text-[10px] text-slate-500">
          A better way to marketplace.
        </p>
      </div>

    </div>
  );
}

const features = [
  {
    type: "discover" as const,
    title: "Discover Great Finds",
    description: "Explore products across different categories."
  },
  {
    type: "community" as const,
    title: "Community Marketplace",
    description: "Connect with buyers and sellers in one place."
  },
  {
    type: "reuse" as const,
    title: "Give Items New Life",
    description: "Buy and sell pre-owned products more sustainably."
  }
];

export default function Home() {
  return (
    <main className="min-h-screen bg-white">

      <section className="relative isolate overflow-hidden bg-[#f6faf7]">

        <div className="pointer-events-none absolute -right-32 -top-32 h-[400px] w-[400px] rounded-full bg-[#dff3e8]/60 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-40 -left-32 h-[400px] w-[400px] rounded-full bg-[#e8fff2] blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-20 sm:pt-16 lg:px-8 lg:pb-24 lg:pt-20">

          <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_.98fr] lg:gap-10">

            <div className="max-w-2xl">

              <div className="inline-flex items-center gap-2 rounded-full border border-[#075e46]/10 bg-white px-4 py-2 shadow-sm">

                <span className="h-2 w-2 rounded-full bg-[#075e46]" />

                <span className="text-xs font-bold tracking-wide text-[#075e46] sm:text-sm">
                  YOUR COMMUNITY MARKETPLACE
                </span>

              </div>

              <h1 className="mt-6 text-[2.65rem] font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl lg:text-[3.65rem]">

                Good finds deserve{" "}

                <span className="text-[#075e46]">
                  a new home.
                </span>

              </h1>

              <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">

                Discover pre-owned products, find great deals and connect with your community. Buy what you need and give quality items another life.

              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">

                <Link
                  href="/listings"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#075e46] px-7 text-sm font-bold text-white shadow-lg shadow-[#075e46]/15 transition-all hover:-translate-y-0.5 hover:bg-[#064c39] sm:h-13"
                >
                  Browse Listings
                  <ArrowIcon />
                </Link>

                <Link
                  href="/register"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-7 text-sm font-bold text-slate-700 transition-all hover:-translate-y-0.5 hover:border-[#075e46] hover:text-[#075e46] sm:h-13"
                >
                  Start Selling
                  <ArrowIcon />
                </Link>

              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-slate-500 sm:text-sm">

                <span className="flex items-center gap-2">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#075e46" strokeWidth="2" className="h-4 w-4">
                    <path d="m5 12 4 4L19 6" />
                  </svg>
                  Easy to explore
                </span>

                <span className="flex items-center gap-2">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#075e46" strokeWidth="2" className="h-4 w-4">
                    <path d="m5 12 4 4L19 6" />
                  </svg>
                  Simple to use
                </span>

              </div>

            </div>

            <MarketplacePreview />

          </div>

          <div className="mt-20 border-t border-slate-200/80 pt-8">

            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">

              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="flex items-center gap-4"
                >

                  <FeatureIcon type={feature.type} />

                  <div>
                    <h3 className="text-sm font-bold text-slate-800">
                      {feature.title}
                    </h3>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {feature.description}
                    </p>
                  </div>

                </div>
              ))}

            </div>

          </div>

        </div>

      </section>

    </main>
  );
}
