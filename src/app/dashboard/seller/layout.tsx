"use client";

import { useState, type ReactNode } from "react";

import Link from "next/link";

import {
  usePathname,
  useRouter
} from "next/navigation";

import { RoleGuard } from "@/components/auth/role-guard";
import { useAuth } from "@/components/providers/auth-provider";
import { authClient } from "@/lib/auth-client";

const basePath = "/dashboard/seller";

type NavigationItem = {
  label: string;
  href: string;
  icon: string;
  enabled: boolean;
};

const navigation: NavigationItem[] = [
  {
    label: "Overview",
    href: basePath,
    icon: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
    enabled: true
  },
  {
    label: "My Listings",
    href: `${basePath}/listings`,
    icon: "M3 7h18v14H3z M3 7l3-4h12l3 4 M12 7v14",
    enabled: true
  },
  {
    label: "Create Listing",
    href: `${basePath}/listings/create`,
    icon: "M12 5v14 M5 12h14",
    enabled: true
  },
  {
    label: "My Sales",
    href: `${basePath}/sales`,
    icon: "M3 3v18h18 M7 14l5-5 4 4 5-7",
    enabled: true
  },
  {
    label: "My Purchases",
    href: `${basePath}/purchases`,
    icon: "M4 8h16l-1 13H5L4 8z M9 8V6a3 3 0 0 1 6 0v2",
    enabled: true
  },
  {
    label: "Payment History",
    href: `${basePath}/payments`,
    icon: "M5 4h14a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z M2 9h20 M6 15h4 M13 15h2",
    enabled: true
  },
  {
    label: "My Profile",
    href: `${basePath}/profile`,
    icon: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21a8 8 0 0 1 16 0",
    enabled: true
  }
];

function Icon({
  path,
  className = "h-5 w-5"
}: {
  path: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`${className} shrink-0`}
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

function SellerDashboardShell({
  children
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();

  const router = useRouter();

  const { data: session } = useAuth();

  const [menuOpen, setMenuOpen] = useState(false);

  const [loggingOut, setLoggingOut] = useState(false);

  const [logoutError, setLogoutError] = useState("");

  const [failedImage, setFailedImage] = useState("");

  const user = session?.user;

  const name = user?.name?.trim() || "Seller";

  const email = user?.email || "";

  const profile = user as
    | {
        image?: string | null;
        profileImage?: string | null;
      }
    | undefined;

  const image =
    profile?.profileImage ||
    profile?.image ||
    "";

  const currentPage = [...navigation]
    .sort((a, b) => b.href.length - a.href.length)
    .find(
      (item) =>
        item.href === basePath
          ? pathname === basePath
          : pathname === item.href ||
            pathname.startsWith(`${item.href}/`)
    );

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      const result = await authClient.signOut();

      if (result.error) {
        throw new Error(
          result.error.message || "Logout failed"
        );
      }

      router.replace("/login");
      router.refresh();
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : "Unable to log out"
      );
    } finally {
      setLoggingOut(false);
    }
  }

  function renderSidebar() {
    return (
      <div className="flex h-full flex-col overflow-y-auto bg-[#103f32] text-white">
        <div className="border-b border-white/10 px-6 py-7">
          <Link
            href={basePath}
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-3"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-xl font-bold">
              B
            </span>

            <div>
              <h2 className="text-xl font-extrabold">
                Bechedaw
              </h2>

              <p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-emerald-100">
                Seller Dashboard
              </p>
            </div>
          </Link>
        </div>

        <nav
          aria-label="Seller dashboard navigation"
          className="flex-1 space-y-2 px-4 py-7"
        >
          <p className="mb-5 px-3 text-xs font-bold uppercase tracking-wider text-emerald-100/60">
            Seller Workspace
          </p>

          {navigation.map((item) => {
            const active =
              currentPage?.href === item.href;

            if (!item.enabled) {
              return (
                <div
                  key={item.href}
                  aria-disabled="true"
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-emerald-100/50"
                >
                  <Icon path={item.icon} />

                  <span className="flex-1">
                    {item.label}
                  </span>

                  <span className="text-[10px]">
                    Soon
                  </span>
                </div>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-white text-[#075e46] shadow-sm"
                    : "text-emerald-50 hover:bg-white/10"
                }`}
              >
                <Icon path={item.icon} />

                <span className="flex-1">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="space-y-3 border-t border-white/10 p-4">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold transition hover:bg-white/20"
          >
            <Icon path="M3 10l9-7 9 7 M5 9v12h14V9 M9 21v-7h6v7" />

            Back to Marketplace
          </Link>

          <button
            type="button"
            disabled={loggingOut}
            onClick={() => void handleLogout()}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-200 transition hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Icon path="M10 17l5-5-5-5 M15 12H3 M14 3h7v18h-7" />

            {loggingOut ? "Logging out..." : "Logout"}
          </button>

          {logoutError && (
            <p
              role="alert"
              className="px-3 text-xs text-red-200"
            >
              {logoutError}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f7f5] text-slate-900">
      <div className="mx-auto flex min-h-screen w-full max-w-[1920px]">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">
          {renderSidebar()}
        </aside>

        {menuOpen && (
          <div className="fixed inset-0 z-[100] lg:hidden">
            <button
              type="button"
              aria-label="Close sidebar"
              onClick={() => setMenuOpen(false)}
              className="absolute inset-0 bg-black/50"
            />

            <aside className="relative h-full w-[280px] max-w-[85vw] shadow-2xl">
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMenuOpen(false)}
                className="absolute top-3 right-3 z-10 rounded-lg bg-white/10 p-2 text-white transition hover:bg-white/20"
              >
                <Icon path="M6 6l12 12 M18 6L6 18" />
              </button>

              {renderSidebar()}
            </aside>
          </div>
        )}

        <div className="min-w-0 flex-1">
          <header className="flex min-h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-4 sm:px-7">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Open sidebar"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-[#075e46] transition hover:bg-emerald-50 lg:hidden"
              >
                <Icon path="M4 6h16 M4 12h16 M4 18h16" />
              </button>

              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  Seller Workspace
                </p>

                <h1 className="truncate text-lg font-extrabold text-slate-900 sm:text-xl">
                  {currentPage?.label || "Seller Dashboard"}
                </h1>
              </div>
            </div>

            <Link
              href={`${basePath}/profile`}
              className="flex min-w-0 items-center gap-3 rounded-xl transition hover:opacity-80"
            >
              {image && image !== failedImage ? (
                <img
                  src={image}
                  alt={name}
                  onError={() => setFailedImage(image)}
                  className="h-11 w-11 shrink-0 rounded-full border border-slate-200 object-cover"
                />
              ) : (
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#e8fff2] font-bold text-[#075e46]">
                  {name.charAt(0).toUpperCase()}
                </span>
              )}

              <div className="hidden min-w-0 sm:block">
                <p className="max-w-40 truncate text-sm font-bold text-slate-900">
                  {name}
                </p>

                <p className="max-w-40 truncate text-xs text-slate-500">
                  {email || "Seller Account"}
                </p>
              </div>
            </Link>
          </header>

          <main className="mx-auto w-full max-w-[1500px] p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

export default function SellerDashboardLayout({
  children
}: {
  children: ReactNode;
}) {
  return (
    <RoleGuard requiredRole="seller">
      <SellerDashboardShell>
        {children}
      </SellerDashboardShell>
    </RoleGuard>
  );
}

