"use client";

import Link from "next/link";

import {
  useState,
  type FormEvent
} from "react";

import {
  ArrowRight,
  ArrowUpRight,
  Mail,
  Phone,
  Send,
  Check,
  ShoppingBag
} from "lucide-react";

import CurrentYear from "./current-year";

type SocialName =
  | "facebook"
  | "instagram"
  | "linkedin"
  | "x";

type SocialLink = {
  label: string;
  href: string;
  icon: SocialName;
};

function getSocialUrl(
  value: string | undefined,
  fallback: string
): string {
  if (!value?.trim()) {
    return fallback;
  }

  try {
    const url = new URL(value.trim());

    if (
      url.protocol !== "https:" &&
      url.protocol !== "http:"
    ) {
      return fallback;
    }

    if (url.username || url.password) {
      return fallback;
    }

    return url.href;
  } catch {
    return fallback;
  }
}

const socialLinks: SocialLink[] = [
  {
    label: "Facebook",
    href: getSocialUrl(
      process.env.NEXT_PUBLIC_FACEBOOK_URL,
      "https://www.facebook.com/"
    ),
    icon: "facebook"
  },
  {
    label: "Instagram",
    href: getSocialUrl(
      process.env.NEXT_PUBLIC_INSTAGRAM_URL,
      "https://www.instagram.com/"
    ),
    icon: "instagram"
  },
  {
    label: "LinkedIn",
    href: getSocialUrl(
      process.env.NEXT_PUBLIC_LINKEDIN_URL,
      "https://www.linkedin.com/"
    ),
    icon: "linkedin"
  },
  {
    label: "X",
    href: getSocialUrl(
      process.env.NEXT_PUBLIC_X_URL,
      "https://x.com/"
    ),
    icon: "x"
  }
];

const quickLinks = [
  {
    label: "Home",
    href: "/"
  },
  {
    label: "Browse Listings",
    href: "/listings"
  },
  {
    label: "Categories",
    href: "/categories"
  },
  {
    label: "Start Selling",
    href: "/register?type=sell"
  },
  {
    label: "Create Account",
    href: "/register"
  }
];

const importantLinks = [
  {
    label: "About Us",
    href: "/about"
  },
  {
    label: "Contact Us",
    href: "/contact"
  },
  {
    label: "Terms & Conditions",
    href: "/terms"
  },
  {
    label: "Privacy Information",
    href: "/terms#privacy"
  },
  {
    label: "Help & Support",
    href: "/contact"
  }
];

function LogoIcon() {
  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#087558] text-white shadow-lg shadow-black/10 transition-colors group-hover:bg-[#09936c]">
      <div className="relative">
        <ShoppingBag
          className="h-7 w-7"
          strokeWidth={1.8}
          aria-hidden="true"
        />

        <Check
          className="absolute top-[12px] left-[8px] h-3 w-3"
          strokeWidth={3}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

function SocialIcon({
  name
}: {
  name: SocialName;
}) {
  if (name === "facebook") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.025 1.792-4.696 4.533-4.696 1.312 0 2.686.236 2.686.236v2.971H15.83c-1.491 0-1.956.931-1.956 1.887v2.262h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073Z" />
      </svg>
    );
  }

  if (name === "instagram") {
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
        <rect
          x="3"
          y="3"
          width="18"
          height="18"
          rx="5"
        />

        <circle
          cx="12"
          cy="12"
          r="4"
        />

        <circle
          cx="17.5"
          cy="6.5"
          r="1"
          fill="currentColor"
          stroke="none"
        />
      </svg>
    );
  }

  if (name === "linkedin") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.901 1.637-1.852 3.37-1.852 3.601 0 4.267 2.37 4.267 5.455v6.288ZM5.337 7.433a2.063 2.063 0 1 1 0-4.126 2.063 2.063 0 0 1 0 4.126ZM7.119 20.452H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-[18px] w-[18px]"
      aria-hidden="true"
    >
      <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.476l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.933Zm-1.29 19.491h2.039L6.486 3.24H4.298l13.313 17.404Z" />
    </svg>
  );
}

function NewsletterSection() {
  const [email, setEmail] = useState("");

  const [error, setError] = useState("");

  const [submitted, setSubmitted] =
    useState(false);

  function handleSubscribe(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const normalizedEmail = email.trim();

    setError("");
    setSubmitted(false);

    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (
      normalizedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        normalizedEmail
      )
    ) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitted(true);
    setEmail("");
  }

  return (
    <section
      aria-labelledby="footer-newsletter-title"
      className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#164638] to-[#12382e] p-6 sm:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-20 h-64 w-64 rounded-full border border-white/10"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -bottom-32 h-72 w-72 rounded-full bg-emerald-400/5"
      />

      <div className="relative grid min-w-0 items-center gap-6 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
        <div className="flex min-w-0 items-start gap-4">
          <div className="hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-emerald-300/20 bg-emerald-300/10 text-[#8de0b4] sm:flex">
            <Mail
              className="h-6 w-6"
              strokeWidth={1.8}
            />
          </div>

          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-[0.18em] text-[#8de0b4] uppercase">
              Newsletter
            </p>

            <h2
              id="footer-newsletter-title"
              className="mt-2 text-xl font-extrabold tracking-tight text-white sm:text-2xl"
            >
              Stay updated with Bechedaw
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-slate-300">
              Get the latest listings, marketplace
              updates and community news in your inbox.
            </p>
          </div>
        </div>

        <div className="min-w-0">
          <form
            onSubmit={handleSubscribe}
            noValidate
            className="flex min-w-0 flex-col gap-3 sm:flex-row"
          >
            <div className="relative min-w-0 flex-1">
              <Mail
                className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />

              <label
                htmlFor="footer-newsletter-email"
                className="sr-only"
              >
                Email address
              </label>

              <input
                id="footer-newsletter-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                value={email}
                aria-invalid={Boolean(error)}
                aria-describedby="newsletter-feedback"
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError("");
                  setSubmitted(false);
                }}
                placeholder="Enter your email address"
                className="h-13 w-full min-w-0 rounded-xl border border-white/15 bg-white/[0.08] pr-4 pl-12 text-sm text-white outline-none transition placeholder:text-slate-400 focus:border-[#8de0b4] focus:ring-4 focus:ring-emerald-300/10"
              />
            </div>

            <button
              type="submit"
              className="group inline-flex h-13 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#a6e6c8] px-6 text-sm font-bold text-[#103f32] shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#c0f4da] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300 active:translate-y-0"
            >
              Subscribe

              <Send
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                strokeWidth={2}
              />
            </button>
          </form>

          <div
            id="newsletter-feedback"
            aria-live="polite"
            className="mt-3 min-h-5"
          >
            {error ? (
              <p className="text-xs font-medium text-rose-300">
                {error}
              </p>
            ) : submitted ? (
              <p className="flex items-center gap-2 text-xs font-medium text-emerald-200">
                <Check className="h-4 w-4 shrink-0" />

                Thanks for your interest! This is a
                newsletter preview. No email was saved.
              </p>
            ) : (
              <p className="text-xs leading-5 text-slate-400">
                Newsletter preview. Email delivery is
                not enabled yet.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function FooterLinks({
  title,
  links
}: {
  title: string;
  links: {
    label: string;
    href: string;
  }[];
}) {
  return (
    <nav
      aria-label={title}
      className="min-w-0"
    >
      <h3 className="text-base font-bold text-white">
        {title}
      </h3>

      <div className="mt-3 h-0.5 w-8 rounded-full bg-[#68c99b]" />

      <ul className="mt-5 space-y-3.5">
        {links.map((item) => (
          <li key={item.label}>
            <Link
              href={item.href}
              className="group inline-flex items-center gap-1.5 text-sm leading-6 text-slate-300 transition-colors hover:text-[#8de0b4] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
            >
              <span>{item.label}</span>

              <ArrowUpRight
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100"
              />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  const contactEmail =
    process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() ||
    "bechedaw@gmail.com";

  const contactPhone =
    process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim();

  return (
    <footer className="relative overflow-hidden bg-[#102a23] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-64 -left-64 h-[500px] w-[500px] rounded-full bg-emerald-500/[0.04] blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 pt-12 pb-28 sm:px-6 sm:pt-16 lg:px-8">
        <div className="grid min-w-0 grid-cols-1 gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_0.85fr_1fr_1fr] xl:gap-x-12">
          <div className="min-w-0">
            <Link
              href="/"
              aria-label="Bechedaw home"
              className="group inline-flex items-center gap-3 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
            >
              <LogoIcon />

              <div>
                <div className="text-2xl leading-none font-extrabold tracking-tight text-white">
                  Bechedaw
                  <span className="text-[#68c99b]">
                    .com
                  </span>
                </div>

                <p className="mt-2 text-[9px] font-bold tracking-[0.16em] text-slate-400 uppercase">
                  Community Marketplace
                </p>
              </div>
            </Link>

            <p className="mt-5 max-w-sm text-sm leading-7 text-slate-300">
              Discover affordable pre-owned products,
              connect with trusted sellers and give
              quality items a new home in your community.
            </p>

            <div className="mt-6">
              <h3 className="text-sm font-bold text-white">
                Follow Our Community
              </h3>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                {socialLinks.map((social) => (
                  <a
                    key={social.icon}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${social.label} in a new tab`}
                    title={social.label}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-slate-200 transition-all duration-200 hover:-translate-y-1 hover:border-[#68c99b] hover:bg-[#087558] hover:text-white hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald-300"
                  >
                    <SocialIcon name={social.icon} />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <FooterLinks
            title="Quick Links"
            links={quickLinks}
          />

          <FooterLinks
            title="Important Links"
            links={importantLinks}
          />

          <div className="min-w-0">
            <h3 className="text-base font-bold text-white">
              Contact Information
            </h3>

            <div className="mt-3 h-0.5 w-8 rounded-full bg-[#68c99b]" />

            <div className="mt-5 space-y-5">
              <div className="flex min-w-0 items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[#8de0b4]">
                  <Mail
                    className="h-5 w-5"
                    strokeWidth={1.8}
                  />
                </div>

                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                    Email Support
                  </p>

                  <a
                    href={`mailto:${contactEmail}`}
                    className="mt-1 block text-sm leading-6 break-all text-slate-200 transition-colors hover:text-[#8de0b4]"
                  >
                    {contactEmail}
                  </a>
                </div>
              </div>

              {contactPhone && (
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-[#8de0b4]">
                    <Phone
                      className="h-5 w-5"
                      strokeWidth={1.8}
                    />
                  </div>

                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                      Call Support
                    </p>

                    <a
                      href={`tel:${contactPhone.replace(
                        /[^\d+]/g,
                        ""
                      )}`}
                      className="mt-1 block text-sm leading-6 break-words text-slate-200 transition-colors hover:text-[#8de0b4]"
                    >
                      {contactPhone}
                    </a>
                  </div>
                </div>
              )}

              <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                <p className="text-sm font-semibold text-white">
                  Need assistance?
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-400">
                  We&apos;re here to help with your
                  marketplace questions.
                </p>

                <Link
                  href="/contact"
                  className="group mt-3 inline-flex items-center gap-2 text-sm font-bold text-[#8de0b4] transition-colors hover:text-white"
                >
                  Contact Us

                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 sm:mt-12">
          <NewsletterSection />
        </div>

        <div className="mt-9 flex flex-col items-center justify-between gap-5 border-t border-white/10 pt-7 text-center sm:flex-row sm:text-left">
          <p className="text-sm leading-6 text-slate-400">
            &copy; <CurrentYear /> Bechedaw.com.
            All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-xs font-medium text-slate-400 sm:justify-end">
            <Link
              href="/terms"
              className="transition-colors hover:text-[#8de0b4]"
            >
              Terms & Conditions
            </Link>

            <span
              aria-hidden="true"
              className="h-3 w-px bg-white/15"
            />

            <Link
              href="/terms#privacy"
              className="transition-colors hover:text-[#8de0b4]"
            >
              Privacy
            </Link>

            <span
              aria-hidden="true"
              className="h-3 w-px bg-white/15"
            />

            <Link
              href="/contact"
              className="transition-colors hover:text-[#8de0b4]"
            >
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}