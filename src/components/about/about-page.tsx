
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
      aria-hidden="true"
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}

function BagIcon() {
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
      <path d="M4 8h16l-1 13H5L4 8Z" />
      <path d="M9 8a3 3 0 0 1 6 0" />
      <path d="m9 14 2 2 4-4" />
    </svg>
  );
}

const values = [
  {
    number: "01",
    title: "Community First",
    description:
      "We believe local communities become stronger when people can connect, exchange and support one another.",
    symbol: "C"
  },
  {
    number: "02",
    title: "Simple Experience",
    description:
      "Buying and selling should feel straightforward. We focus on a clear, accessible and easy-to-use marketplace.",
    symbol: "S"
  },
  {
    number: "03",
    title: "Reuse More",
    description:
      "Giving pre-owned products another life can reduce unnecessary waste and make useful items available to others.",
    symbol: "R"
  },
  {
    number: "04",
    title: "Trust Matters",
    description:
      "Clear product information and responsible marketplace practices help buyers and sellers make informed decisions.",
    symbol: "T"
  }
];

const steps = [
  {
    number: "01",
    title: "Discover",
    description:
      "Explore different categories and find products that match your needs."
  },
  {
    number: "02",
    title: "Connect",
    description:
      "Review product information and connect with the community seller."
  },
  {
    number: "03",
    title: "Exchange",
    description:
      "Discuss the product and arrange your purchase with the seller."
  },
  {
    number: "04",
    title: "Reuse",
    description:
      "Enjoy your find and help useful products stay in circulation."
  }
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#f7faf8]">

      <section className="relative overflow-hidden border-b border-[#e1eee7] bg-gradient-to-br from-[#f0fbf5] via-white to-[#e8fff2]">

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-24">

          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#cce8da] bg-white px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] text-[#075e46] shadow-sm">
              <span className="h-2 w-2 rounded-full bg-[#075e46]" />
              About Bechedaw
            </span>

            <h1 className="mt-7 max-w-2xl text-4xl font-extrabold leading-[1.12] tracking-tight text-[#172033] sm:text-5xl lg:text-6xl">
              A better way to{" "}
              <span className="text-[#075e46]">
                buy, sell and reuse.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              Bechedaw.com is a community marketplace
              designed to bring buyers and sellers
              together. Discover useful pre-owned
              products, find great deals and give
              quality items another life.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">

              <Link
                href="/listings"
                className="inline-flex h-12 items-center justify-center gap-3 rounded-xl bg-[#075e46] px-6 text-sm font-bold text-white shadow-lg shadow-[#075e46]/15 transition hover:-translate-y-0.5 hover:bg-[#064b39]"
              >
                Explore Listings
                <ArrowIcon />
              </Link>

              <Link
                href="/contact"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-6 text-sm font-bold text-slate-700 transition hover:border-[#075e46]/30 hover:text-[#075e46]"
              >
                Get in Touch
              </Link>

            </div>

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3">

              {[
                "Easy to explore",
                "Simple to use",
                "Community focused"
              ].map((item) => (
                <span
                  key={item}
                  className="flex items-center gap-2 text-sm font-medium text-slate-600"
                >
                  <span className="text-[#075e46]">
                    <CheckIcon />
                  </span>
                  {item}
                </span>
              ))}

            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl">

            <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-[#c9efdc]/60 blur-3xl" />
            <div className="absolute -bottom-8 -left-8 h-40 w-40 rounded-full bg-[#d7e9ff]/60 blur-3xl" />

            <div className="relative rounded-[2rem] border border-white bg-white/80 p-4 shadow-2xl shadow-[#075e46]/10 backdrop-blur-sm sm:p-6">

              <div className="flex items-center justify-between gap-3">

                <div className="flex items-center gap-3">

                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#075e46] text-white">
                    <BagIcon />
                  </span>

                  <div>
                    <h3 className="font-extrabold text-slate-900">
                      Bechedaw
                    </h3>
                    <p className="text-[10px] font-semibold tracking-widest text-slate-500">
                      COMMUNITY MARKETPLACE
                    </p>
                  </div>

                </div>

                <span className="rounded-full bg-[#e8fff2] px-3 py-2 text-xs font-bold text-[#075e46]">
                  Discover & Explore
                </span>

              </div>

              <div className="mt-6 grid grid-cols-2 gap-3">

                <div className="flex min-h-[230px] flex-col justify-between rounded-2xl bg-[#f3ddc6] p-5 sm:min-h-[270px]">

                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#865d3d]">
                      Home & Living
                    </p>

                    <h4 className="mt-3 text-xl font-extrabold leading-snug text-[#65452f] sm:text-2xl">
                      Make your space special.
                    </h4>
                  </div>

                  <div className="flex justify-center py-3 text-7xl">
                    <span aria-hidden="true">⌂</span>
                  </div>

                  <p className="text-xs font-semibold text-[#795638]">
                    Find something you love
                  </p>

                </div>

                <div className="grid grid-rows-2 gap-3">

                  <div className="flex flex-col items-center justify-center rounded-2xl bg-[#dceafa] p-4 text-center">
                    <span className="text-5xl" aria-hidden="true">
                      ◈
                    </span>
                    <h4 className="mt-3 text-sm font-extrabold text-[#314f71]">
                      Tech & Gadgets
                    </h4>
                  </div>

                  <div className="flex flex-col items-center justify-center rounded-2xl bg-[#f5dfeb] p-4 text-center">
                    <span className="text-5xl" aria-hidden="true">
                      ♡
                    </span>
                    <h4 className="mt-3 text-sm font-extrabold text-[#87536e]">
                      Everyday Finds
                    </h4>
                  </div>

                </div>

              </div>

              <div className="mt-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">

                <h4 className="font-bold text-slate-900">
                  One marketplace, endless possibilities.
                </h4>

                <div className="mt-4 flex flex-wrap gap-2">
                  {["Buy locally", "Sell simply", "Reuse more"].map(
                    (item) => (
                      <span
                        key={item}
                        className="rounded-full bg-[#e8fff2] px-4 py-2 text-xs font-bold text-[#075e46]"
                      >
                        {item}
                      </span>
                    )
                  )}
                </div>

              </div>

            </div>
          </div>

        </div>
      </section>

      <section className="bg-white py-16 sm:py-20 lg:py-24">

        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20 lg:px-8">

          <div>
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#075e46]">
              Our Story
            </span>

            <h2 className="mt-4 text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl">
              Bringing people and useful products together.
            </h2>
          </div>

          <div className="space-y-5 text-base leading-8 text-slate-600">

            <p>
              Every community has products that are no
              longer needed by one person but could be
              valuable to someone else. Bechedaw.com
              brings these opportunities together in
              one accessible marketplace.
            </p>

            <p>
              Our goal is to make discovering, buying
              and selling pre-owned goods easier.
              Whether someone is searching for a useful
              everyday product or looking to find a
              new home for an item, the marketplace
              provides a place to connect.
            </p>

            <p>
              We believe that better marketplace
              experiences begin with simplicity,
              useful information and stronger
              community connections.
            </p>

          </div>

        </div>
      </section>

      <section className="bg-[#f7faf8] py-16 sm:py-20">

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <div className="mx-auto mb-12 max-w-2xl text-center">

            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#075e46]">
              What Guides Us
            </span>

            <h2 className="mt-4 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Our Mission & Vision
            </h2>

            <p className="mt-4 leading-7 text-slate-600">
              Building a marketplace where useful products
              find new owners and communities stay connected.
            </p>

          </div>

          <div className="grid gap-6 md:grid-cols-2">

            <div className="rounded-3xl bg-[#075e46] p-7 text-white shadow-xl shadow-[#075e46]/10 sm:p-10">

              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 text-xl font-bold">
                M
              </span>

              <h3 className="mt-7 text-2xl font-extrabold">
                Our Mission
              </h3>

              <p className="mt-4 leading-8 text-white/80">
                To make buying and selling pre-owned
                products more accessible through a
                simple, community-oriented marketplace
                that connects people with useful items.
              </p>

            </div>

            <div className="rounded-3xl border border-[#d9ebe1] bg-white p-7 shadow-sm sm:p-10">

              <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#e8fff2] text-xl font-bold text-[#075e46]">
                V
              </span>

              <h3 className="mt-7 text-2xl font-extrabold text-slate-900">
                Our Vision
              </h3>

              <p className="mt-4 leading-8 text-slate-600">
                To encourage a culture of reuse and
                community exchange where people can
                discover value in pre-owned products
                and make more of what they already have.
              </p>

            </div>

          </div>

        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <div className="mb-12 max-w-2xl">

            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#075e46]">
              Our Core Values
            </span>

            <h2 className="mt-4 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              What makes Bechedaw different?
            </h2>

            <p className="mt-4 leading-7 text-slate-600">
              The principles that shape the experience
              we want to create for every marketplace user.
            </p>

          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {values.map((value) => (
              <article
                key={value.number}
                className="group rounded-2xl border border-slate-200 bg-white p-6 transition duration-300 hover:-translate-y-1 hover:border-[#075e46]/30 hover:shadow-xl hover:shadow-[#075e46]/5"
              >

                <div className="flex items-center justify-between">

                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e8fff2] text-xl font-extrabold text-[#075e46]">
                    {value.symbol}
                  </span>

                  <span className="text-sm font-bold text-slate-300">
                    {value.number}
                  </span>

                </div>

                <h3 className="mt-7 text-lg font-extrabold text-slate-900 transition-colors group-hover:text-[#075e46]">
                  {value.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {value.description}
                </p>

              </article>
            ))}

          </div>
        </div>
      </section>

      <section className="bg-[#f7faf8] py-16 sm:py-20">

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

          <div className="mx-auto mb-12 max-w-2xl text-center">

            <span className="text-xs font-bold uppercase tracking-[0.18em] text-[#075e46]">
              Simple Experience
            </span>

            <h2 className="mt-4 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              How Bechedaw Works
            </h2>

            <p className="mt-4 leading-7 text-slate-600">
              From discovering a product to connecting
              with a seller, the marketplace makes
              the process straightforward.
            </p>

          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

            {steps.map((step) => (
              <article
                key={step.number}
                className="rounded-2xl border border-[#dcebe2] bg-white p-6"
              >

                <span className="text-3xl font-extrabold text-[#075e46]/20">
                  {step.number}
                </span>

                <h3 className="mt-5 text-xl font-extrabold text-slate-900">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-600">
                  {step.description}
                </p>

              </article>
            ))}

          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-16 sm:px-6 sm:py-20 lg:px-8">

        <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#075e46] to-[#087457] px-6 py-12 text-center shadow-xl shadow-[#075e46]/15 sm:px-12 sm:py-16">

          <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
            Ready to discover something useful?
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-white/80">
            Explore products, connect with community
            sellers and find your next great deal.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">

            <Link
              href="/listings"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-[#075e46] transition hover:bg-[#e8fff2]"
            >
              Browse Listings
              <ArrowIcon />
            </Link>

            <Link
              href="/contact"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-white/40 px-6 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Contact Us
            </Link>

          </div>

        </div>
      </section>

    </main>
  );
}
