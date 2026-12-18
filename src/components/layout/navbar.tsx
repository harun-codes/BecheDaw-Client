
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode
} from "react";

import { useAuth } from "@/components/providers/auth-provider";
import { authClient } from "@/lib/auth-client";

type NavbarUser = {
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  profileImage?: string | null;
  role?: string | null;
};

type IconName =
  | "search"
  | "menu"
  | "close"
  | "chevron"
  | "dashboard"
  | "orders"
  | "listings"
  | "settings"
  | "logout";

const navigationLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Listings", href: "/listings" },
  { label: "Categories", href: "/categories" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" }
];

function Icon({
  name,
  className = "h-5 w-5"
}: {
  name: IconName;
  className?: string;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {name === "search" && (
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </>
      )}

      {name === "menu" && (
        <>
          <path d="M4 7h16" />
          <path d="M4 12h16" />
          <path d="M4 17h16" />
        </>
      )}

      {name === "close" && (
        <>
          <path d="m18 6-12 12" />
          <path d="m6 6 12 12" />
        </>
      )}

      {name === "chevron" && (
        <path d="m6 9 6 6 6-6" />
      )}

      {name === "dashboard" && (
        <>
          <rect x="3" y="3" width="8" height="8" rx="1.5" />
          <rect x="13" y="3" width="8" height="5" rx="1.5" />
          <rect x="13" y="10" width="8" height="11" rx="1.5" />
          <rect x="3" y="13" width="8" height="8" rx="1.5" />
        </>
      )}

      {name === "orders" && (
        <>
          <path d="M6 3h12l3 4H3l3-4Z" />
          <path d="M4 7v13h16V7" />
          <path d="M9 12h6" />
          <path d="M9 16h6" />
        </>
      )}

      {name === "listings" && (
        <>
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M8 8h8" />
          <path d="M8 12h8" />
          <path d="M8 16h5" />
        </>
      )}

      {name === "settings" && (
        <>
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a8 8 0 0 0 0-6" />
          <path d="M4.6 9a8 8 0 0 0 0 6" />
          <path d="M9 4.6a8 8 0 0 1 6 0" />
          <path d="M9 19.4a8 8 0 0 0 6 0" />
          <path d="m7 5-2 2" />
          <path d="m17 5 2 2" />
          <path d="m7 19-2-2" />
          <path d="m17 19 2-2" />
        </>
      )}

      {name === "logout" && (
        <>
          <path d="M10 17l5-5-5-5" />
          <path d="M15 12H3" />
          <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
        </>
      )}
    </svg>
  );
}

function getDashboardPath(role?: string | null) {
  switch (role) {
    case "admin":
      return "/dashboard/admin";

    case "seller":
      return "/dashboard/seller";

    default:
      return "/dashboard/user";
  }
}

function getProfilePath(role?: string | null) {
  switch (role) {
    case "admin":
      return "/dashboard/admin/settings";

    case "seller":
      return "/dashboard/seller/profile";

    default:
      return "/dashboard/user/profile";
  }
}

function getRoleLabel(role?: string | null) {
  switch (role) {
    case "admin":
      return "Admin";

    case "seller":
      return "Seller";

    default:
      return "Buyer";
  }
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const { data: session, isPending } = useAuth();

  const user = session?.user as NavbarUser | undefined;

  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  const profileRef = useRef<HTMLDivElement>(null);

  const role = user?.role ?? "user";

  const roleLabel = getRoleLabel(role);

  const dashboardPath = getDashboardPath(role);

  const profilePath = getProfilePath(role);

  const profileImage = user?.profileImage || user?.image || "";

  const displayName =
    user?.name?.trim() ||
    user?.email?.split("@")[0] ||
    "My Account";

  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join("")
    .toUpperCase();

  const isDashboard = pathname.startsWith("/dashboard");

  const accountLinks = [
    {
      label: "Dashboard",
      href: dashboardPath,
      icon: "dashboard" as IconName
    },

    ...(role === "seller"
      ? [
          {
            label: "My Listings",
            href: "/dashboard/seller/listings",
            icon: "listings" as IconName
          },
          {
            label: "My Purchases",
            href: "/dashboard/seller/purchases",
            icon: "orders" as IconName
          }
        ]
      : role === "user"
        ? [
            {
              label: "My Orders",
              href: "/dashboard/user/orders",
              icon: "orders" as IconName
            }
          ]
        : []),

    {
      label: "Profile Settings",
      href: profilePath,
      icon: "settings" as IconName
    }
  ];

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMobileOpen(false);
    setProfileOpen(false);
    setLogoutError("");
  }, [pathname]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
        setMobileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const isActive = (href: string) => {
    if (href === "/") {
      return pathname === "/";
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const query = searchTerm.trim();

    if (!query) {
      router.push("/listings");
      return;
    }

    router.push(`/listings?search=${encodeURIComponent(query)}`);

    setMobileOpen(false);
  };

  const handleLogout = async () => {
    if (signingOut) return;

    setSigningOut(true);
    setLogoutError("");

    try {
      const result = await authClient.signOut();

      if (result.error) {
        setLogoutError("Unable to sign out. Please try again.");
        return;
      }

      setProfileOpen(false);
      setMobileOpen(false);

      router.replace("/");
      router.refresh();
    } catch {
      setLogoutError("Something went wrong. Please try again.");
    } finally {
      setSigningOut(false);
    }
  };

  if (isDashboard) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white shadow-sm">

      <div className="relative mx-auto w-full max-w-[1800px] px-3 sm:px-6 xl:px-8">

        <div className="flex h-[68px] items-center gap-2 sm:h-[76px] sm:gap-3">

          {/* BRAND */}

          <Link
            href="/"
            aria-label="Bechedaw.com homepage"
            className="group flex shrink-0 items-center gap-2"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#075e46] text-white shadow-sm transition-transform duration-200 group-hover:scale-105 sm:h-11 sm:w-11">

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-6 w-6"
                aria-hidden="true"
              >
                <path d="M3 9h18l-1.5 12h-15L3 9Z" />
                <path d="M8 9a4 4 0 0 1 8 0" />
                <path d="m9 15 2 2 4-4" />
              </svg>

            </span>

            <span className="flex flex-col">
              <span className="whitespace-nowrap text-[17px] font-extrabold leading-6 tracking-tight text-slate-900 sm:text-[22px]">
                Bechedaw<span className="text-[#075e46]">.com</span>
              </span>

              <span className="hidden text-[9px] font-semibold tracking-[0.13em] text-slate-500 sm:block">
                COMMUNITY MARKETPLACE
              </span>
            </span>

          </Link>

          {/* DESKTOP NAVIGATION */}

          <nav className="hidden min-w-0 flex-1 items-center justify-center gap-3 lg:flex xl:gap-6">

            {navigationLinks.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className={`whitespace-nowrap text-[16px] font-semibold transition-colors xl:text-sm ${
                  isActive(item.href)
                    ? "text-[#075e46]"
                    : "text-slate-600 hover:text-[#075e46]"
                }`}
              >
                {item.label}
              </Link>
            ))}

          </nav>

          {/* INLINE SEARCH FORM */}

          <form
            onSubmit={handleSearch}
            role="search"
            className="ml-auto flex min-w-0 flex-1 items-center gap-1.5 lg:ml-0 lg:w-[230px] lg:flex-none xl:w-[290px]"
          >

            <div className="flex h-10 min-w-0 flex-1 items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 transition-colors focus-within:border-[#075e46] focus-within:bg-white sm:px-3">

              <Icon
                name="search"
                className="h-[18px] w-[18px] shrink-0 text-slate-400"
              />

              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search products..."
                aria-label="Search products, categories and listings"
                className="h-full w-full min-w-0 bg-transparent px-2 text-xs text-slate-800 outline-none placeholder:text-slate-400 sm:text-sm"
              />

            </div>

            <button
              type="submit"
              className="flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#075e46] px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#064c39] sm:px-4 sm:text-sm"
            >
              <span className="hidden sm:inline">Search</span>

              <Icon
                name="search"
                className="h-[17px] w-[17px] sm:hidden"
              />
            </button>

          </form>

          {/* ACCOUNT SECTION */}

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">

            {!isPending && !user && (
              <>
                <Link
                  href="/login"
                  className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-[#075e46] sm:inline-flex"
                >
                  Log in
                </Link>

                <Link
                  href="/register"
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-[#075e46] px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#064c39] sm:px-4 sm:text-sm"
                >
                  Sign up
                </Link>
              </>
            )}

            {isPending && (
              <div className="h-9 w-12 animate-pulse rounded-lg bg-slate-100" />
            )}

            {/* PROFILE DROPDOWN */}

            {!isPending && user && (
              <div ref={profileRef} className="relative hidden sm:block">

                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((previous) => !previous);
                    setLogoutError("");
                  }}
                  aria-label="Open profile menu"
                  aria-expanded={profileOpen}
                  className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 p-1.5 pr-2 transition-colors hover:border-[#075e46]/30 hover:bg-[#e8fff2]/60 sm:gap-2.5 sm:pr-3"
                >

                  <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#e8fff2] text-xs font-bold text-[#075e46]">

                    {profileImage ? (
                      <img
                        src={profileImage}
                        alt={displayName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      initials
                    )}

                  </span>

                  <span className="hidden min-w-0 text-left xl:block">

                    <span className="block max-w-[100px] truncate text-sm font-bold text-slate-800">
                      {displayName}
                    </span>

                    <span className="block text-[10px] text-slate-500">
                      {roleLabel} Account
                    </span>

                  </span>

                  <Icon
                    name="chevron"
                    className={`hidden h-4 w-4 text-slate-500 transition-transform xl:block ${
                      profileOpen ? "rotate-180" : ""
                    }`}
                  />

                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-[calc(100%+12px)] z-[60] w-[290px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">

                    <div className="border-b border-slate-100 bg-[#e8fff2]/60 p-4">

                      <div className="flex items-center gap-3">

                        <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#075e46] text-sm font-bold text-white">

                          {profileImage ? (
                            <img
                              src={profileImage}
                              alt={displayName}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            initials
                          )}

                        </span>

                        <div className="min-w-0">

                          <p className="truncate text-sm font-bold text-slate-900">
                            {displayName}
                          </p>

                          <p className="truncate text-xs text-slate-500">
                            {user.email}
                          </p>

                          <span className="mt-1 inline-flex rounded-full bg-[#075e46]/10 px-2 py-0.5 text-[10px] font-bold uppercase text-[#075e46]">
                            {roleLabel}
                          </span>

                        </div>

                      </div>

                    </div>

                    <div className="p-2">

                      {accountLinks.map((item) => (
                        <Link
                          key={item.label}
                          href={item.href}
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-[#e8fff2] hover:text-[#075e46]"
                        >
                          <Icon
                            name={item.icon}
                            className="h-[18px] w-[18px]"
                          />

                          {item.label}
                        </Link>
                      ))}

                    </div>

                    <div className="border-t border-slate-100 p-2">

                      {logoutError && (
                        <p className="px-3 py-2 text-xs font-medium text-red-600">
                          {logoutError}
                        </p>
                      )}

                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={signingOut}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 disabled:opacity-60"
                      >
                        <Icon name="logout" />

                        {signingOut ? "Signing out..." : "Sign out"}
                      </button>

                    </div>

                  </div>
                )}

              </div>
            )}

            {/* MOBILE MENU BUTTON */}

            <button
              type="button"
              onClick={() => {
                setMobileOpen((previous) => !previous);
                setProfileOpen(false);
              }}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors hover:bg-slate-100 lg:hidden"
            >
              <Icon name={mobileOpen ? "close" : "menu"} />
            </button>

          </div>

        </div>

        {/* MOBILE NAVIGATION */}

        {mobileOpen && (
          <div
            id="mobile-navigation"
            className="border-t border-slate-100 py-3 lg:hidden"
          >

            <nav className="flex flex-col gap-1">

              {navigationLinks.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-4 py-3 text-sm font-semibold transition-colors ${
                    isActive(item.href)
                      ? "bg-[#e8fff2] text-[#075e46]"
                      : "text-slate-700 hover:bg-slate-50 hover:text-[#075e46]"
                  }`}
                >
                  {item.label}
                </Link>
              ))}

            </nav>

            {!isPending && !user && (
              <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">

                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex h-11 items-center justify-center rounded-lg border border-slate-200 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Log in
                </Link>

                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex h-11 items-center justify-center rounded-lg bg-[#075e46] text-sm font-semibold text-white hover:bg-[#064c39]"
                >
                  Create Account
                </Link>

              </div>
            )}

            {!isPending && user && (
              <div className="mt-3 border-t border-slate-100 pt-3">

                <div className="mb-2 flex items-center gap-3 px-4">

                  <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-[#e8fff2] text-sm font-bold text-[#075e46]">

                    {profileImage ? (
                      <img
                        src={profileImage}
                        alt={displayName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      initials
                    )}

                  </span>

                  <div className="min-w-0">

                    <p className="truncate text-sm font-bold text-slate-800">
                      {displayName}
                    </p>

                    <p className="text-xs text-slate-500">
                      {roleLabel} Account
                    </p>

                  </div>

                </div>

                {accountLinks.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-[#e8fff2] hover:text-[#075e46]"
                  >
                    <Icon name={item.icon} />

                    {item.label}
                  </Link>
                ))}

                {logoutError && (
                  <p className="px-4 py-2 text-xs text-red-600">
                    {logoutError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={signingOut}
                  className="mt-2 flex w-full items-center gap-3 border-t border-slate-100 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-60"
                >
                  <Icon name="logout" />

                  {signingOut ? "Signing out..." : "Sign out"}
                </button>

              </div>
            )}

          </div>
        )}

      </div>

    </header>
  );
}
