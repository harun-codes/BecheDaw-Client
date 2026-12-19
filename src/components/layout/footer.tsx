
import Link from "next/link";

type SocialName = "facebook" | "instagram" | "linkedin" | "x";

type SocialLink = {
  label: string;
  href: string;
  icon: SocialName;
};

const socialCandidates = [
  {
    label: "Facebook",
    href: process.env.NEXT_PUBLIC_FACEBOOK_URL,
    icon: "facebook" as const
  },
  {
    label: "Instagram",
    href: process.env.NEXT_PUBLIC_INSTAGRAM_URL,
    icon: "instagram" as const
  },
  {
    label: "LinkedIn",
    href: process.env.NEXT_PUBLIC_LINKEDIN_URL,
    icon: "linkedin" as const
  },
  {
    label: "X",
    href: process.env.NEXT_PUBLIC_X_URL,
    icon: "x" as const
  }
];

function isExternalUrl(
  value: string | undefined
): value is string {
  if (!value) return false;

  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" ||
      url.protocol === "http:"
    );
  } catch {
    return false;
  }
}

const socialLinks: SocialLink[] = socialCandidates.flatMap(
  (item) =>
    isExternalUrl(item.href)
      ? [{ ...item, href: item.href }]
      : []
);

function LogoIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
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
        <path d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2V10H7.5v3h2.8v8h3.2Z" />
      </svg>
    );
  }

  if (name === "instagram") {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        className="h-5 w-5"
        aria-hidden="true"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle
          cx="17.5"
          cy="6.5"
          r="0.8"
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
        <path d="M5.2 3.5a2.2 2.2 0 1 0 0 4.4 2.2 2.2 0 0 0 0-4.4ZM3.3 9.5h3.8V21H3.3V9.5Zm6.2 0h3.6v1.6h.1c.5-.9 1.7-1.9 3.5-1.9 3.8 0 4.5 2.5 4.5 5.7V21h-3.8v-5.4c0-1.3 0-3-1.9-3s-2.2 1.4-2.2 2.9V21H9.5V9.5Z" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M18.9 2H22l-6.8 7.8L23.2 22h-6.3l-4.9-7.2L5.8 22H2.6l7.3-8.4L1.8 2h6.5l4.4 6.6L18.9 2Zm-1.1 18h1.7L7.3 3.9H5.5L17.8 20Z" />
    </svg>
  );
}

function NewsletterSection() {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 sm:p-6">

      <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#a6e6c8]">
        Stay Connected
      </span>

      <h3 className="mt-3 text-xl font-extrabold text-white">
        Join Our Community
      </h3>

      <p className="mt-2 text-sm leading-6 text-slate-300">
        Get updates about marketplace news,
        new features and community activities.
      </p>

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">

        <input
          type="email"
          disabled
          placeholder="Email subscription coming soon"
          aria-label="Newsletter email address"
          className="h-12 min-w-0 flex-1 rounded-xl border border-white/10 bg-white/10 px-4 text-sm text-white placeholder:text-slate-400 disabled:cursor-not-allowed"
        />

        <button
          type="button"
          disabled
          className="h-12 shrink-0 rounded-xl bg-[#075e46] px-5 text-sm font-bold text-white opacity-70"
        >
          Coming Soon
        </button>

      </div>

      <p className="mt-3 text-xs text-slate-400">
        Newsletter subscription will be enabled in a future update.
      </p>

    </div>
  );
}

export default function Footer() {
  const contactEmail =
    process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();

  const contactPhone =
    process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim();

  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#102a23] text-white">

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">

        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.7fr_0.7fr_1.2fr] lg:gap-12">

          <div>

            <Link
              href="/"
              className="inline-flex items-center gap-3"
              aria-label="Bechedaw homepage"
            >

              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#075e46] text-white shadow-lg">
                <LogoIcon />
              </span>

              <span>
                <span className="block text-2xl font-extrabold tracking-tight">
                  Bechedaw<span className="text-[#68c99b]">.com</span>
                </span>

                <span className="block text-[10px] font-semibold tracking-[0.17em] text-slate-400">
                  COMMUNITY MARKETPLACE
                </span>
              </span>

            </Link>

            <p className="mt-6 max-w-sm text-sm leading-7 text-slate-300">
              Bechedaw.com is a community marketplace
              where people discover affordable pre-owned
              products, connect with sellers and give
              quality items another life.
            </p>

            <div className="mt-7">

              <h4 className="text-sm font-bold text-white">
                Follow Our Community
              </h4>

              {socialLinks.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-3">

                  {socialLinks.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:border-[#68c99b] hover:bg-[#075e46] hover:text-white"
                    >
                      <SocialIcon name={social.icon} />
                    </a>
                  ))}

                </div>
              ) : (
                <p className="mt-3 text-xs text-slate-400">
                  Our social channels will be available soon.
                </p>
              )}

            </div>

          </div>

          <div>

            <h3 className="text-base font-extrabold text-white">
              Quick Links
            </h3>

            <ul className="mt-6 space-y-4">

              {[
                { label: "Home", href: "/" },
                { label: "Browse Listings", href: "/listings" },
                { label: "Categories", href: "/#categories" },
                { label: "About Us", href: "/about" },
                { label: "Contact Us", href: "/contact" }
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-slate-300 transition hover:text-[#8de0b4]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}

            </ul>

          </div>

          <div>

            <h3 className="text-base font-extrabold text-white">
              Important Links
            </h3>

            <ul className="mt-6 space-y-4">

              {[
                { label: "Our Mission", href: "/about" },
                { label: "Marketplace Terms", href: "/terms" },
                { label: "Privacy Information", href: "/terms#privacy" },
                { label: "Start Selling", href: "/register?type=sell" },
                { label: "Get Support", href: "/contact" }
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-slate-300 transition hover:text-[#8de0b4]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}

            </ul>

          </div>

          <div>

            <h3 className="text-base font-extrabold text-white">
              Contact Information
            </h3>

            <div className="mt-6 space-y-5">

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Email Support
                </p>

                {contactEmail ? (
                  <a
                    href={`mailto:${contactEmail}`}
                    className="mt-2 block break-all text-sm text-slate-200 transition hover:text-[#8de0b4]"
                  >
                    {contactEmail}
                  </a>
                ) : (
                  <Link
                    href="/contact"
                    className="mt-2 inline-block text-sm text-slate-200 hover:text-[#8de0b4]"
                  >
                    Contact our support team
                  </Link>
                )}
              </div>

              {contactPhone && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Phone
                  </p>

                  <a
                    href={`tel:${contactPhone}`}
                    className="mt-2 block text-sm text-slate-200 transition hover:text-[#8de0b4]"
                  >
                    {contactPhone}
                  </a>
                </div>
              )}

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Support
                </p>

                <Link
                  href="/contact"
                  className="mt-2 inline-flex items-center gap-2 text-sm text-slate-200 transition hover:text-[#8de0b4]"
                >
                  Visit Contact Page
                  <span aria-hidden="true">→</span>
                </Link>
              </div>

            </div>

          </div>

        </div>

        <div className="mt-14 border-t border-white/10 pt-10">

          <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">

            <div>
              <h3 className="text-lg font-extrabold text-white">
                Stay Updated with Bechedaw
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-400">
                Stay connected with our marketplace community.
              </p>
            </div>

            <NewsletterSection />

          </div>

        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-7 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">

          <p className="text-sm text-slate-400">
            © {currentYear} Bechedaw.com. All rights reserved.
          </p>

          <div className="flex flex-wrap justify-center gap-5 text-xs text-slate-400 sm:justify-end">

            <Link
              href="/terms"
              className="transition hover:text-white"
            >
              Terms & Conditions
            </Link>

            <Link
              href="/terms#privacy"
              className="transition hover:text-white"
            >
              Privacy
            </Link>

            <Link
              href="/contact"
              className="transition hover:text-white"
            >
              Contact
            </Link>

          </div>

        </div>

      </div>
    </footer>
  );
}
