
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { RoleGuard } from "@/components/auth/role-guard";
import { useAuth } from "@/components/providers/auth-provider";

type IconName =
  | "overview"
  | "users"
  | "sellers"
  | "listings"
  | "categories"
  | "orders"
  | "transactions"
  | "reviews"
  | "menu"
  | "close";

type AdminProfile = {
  name?: string | null;
  email?: string | null;
};

type NavigationItem = {
  label: string;
  href: string;
  icon: IconName;
};

const navigationItems: NavigationItem[] = [
  {
    label: "Overview",
    href: "/dashboard/admin",
    icon: "overview"
  },
  {
    label: "Manage Users",
    href: "/dashboard/admin/users",
    icon: "users"
  },
  {
    label: "Manage Sellers",
    href: "/dashboard/admin/sellers",
    icon: "sellers"
  },
  {
    label: "Manage Listings",
    href: "/dashboard/admin/listings",
    icon: "listings"
  },
  {
    label: "Manage Categories",
    href: "/dashboard/admin/categories",
    icon: "categories"
  },
  {
    label: "Manage Orders",
    href: "/dashboard/admin/orders",
    icon: "orders"
  },
  {
    label: "Manage Transactions",
    href: "/dashboard/admin/transactions",
    icon: "transactions"
  },
  {
    label: "Manage Reviews",
    href: "/dashboard/admin/reviews",
    icon: "reviews"
  },
  {
    label: "Profile Settings",
    href: "/dashboard/admin/settings",
    icon: "menu"
  }
];

function isNavigationItemActive(
  pathname: string,
  href: string
): boolean {
  if (href === "/dashboard/admin") {
    return pathname === href;
  }

  return (
    pathname === href ||
    pathname.startsWith(`${href}/`)
  );
}

function AdminIcon({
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
      {name === "overview" && (
        <>
          <rect x="3" y="3" width="8" height="8" rx="1.5" />
          <rect x="13" y="3" width="8" height="5" rx="1.5" />
          <rect x="13" y="10" width="8" height="11" rx="1.5" />
          <rect x="3" y="13" width="8" height="8" rx="1.5" />
        </>
      )}

      {name === "users" && (
        <>
          <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
          <circle cx="10" cy="7" r="4" />
          <path d="M20 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </>
      )}

      {name === "sellers" && (
        <>
          <path d="M3 10h18l-2-7H5l-2 7Z" />
          <path d="M5 10v11h14V10" />
          <path d="M9 21v-7h6v7" />
          <path d="M3 10a3 3 0 0 0 6 0" />
          <path d="M9 10a3 3 0 0 0 6 0" />
          <path d="M15 10a3 3 0 0 0 6 0" />
        </>
      )}

      {name === "listings" && (
        <>
          <path d="m12 3 9 5-9 5-9-5 9-5Z" />
          <path d="m3 12 9 5 9-5" />
          <path d="m3 16 9 5 9-5" />
        </>
      )}

      {name === "categories" && (
        <>
          <path d="M20 13 13 20H5a2 2 0 0 1-2-2v-8l7-7h8l4 4v6Z" />
          <circle cx="16" cy="8" r="1.5" />
        </>
      )}

      {name === "orders" && (
        <>
          <circle cx="9" cy="21" r="1" />
          <circle cx="19" cy="21" r="1" />
          <path d="M2 3h2l2.5 12.5a2 2 0 0 0 2 1.5h9.7a2 2 0 0 0 2-1.6L22 8H5" />
        </>
      )}

      {name === "transactions" && (
        <>
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <path d="M2 10h20" />
          <path d="M6 15h4" />
        </>
      )}

      {name === "reviews" && (
        <>
          <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.9-5.5a9 9 0 0 1-.9-4A8.5 8.5 0 0 1 12.5 3H13a8.5 8.5 0 0 1 8 8v.5Z" />
          <path d="m12 7 1.2 2.5 2.8.4-2 2 .5 2.8-2.5-1.3-2.5 1.3.5-2.8-2-2 2.8-.4L12 7Z" />
        </>
      )}

      {name === "menu" && (
        <>
          <path d="M4 6h16" />
          <path d="M4 12h16" />
          <path d="M4 18h16" />
        </>
      )}

      {name === "close" && (
        <>
          <path d="m18 6-12 12" />
          <path d="m6 6 12 12" />
        </>
      )}
    </svg>
  );
}

function SidebarContent({
  pathname,
  onNavigate
}: {
  pathname: string;
  onNavigate: () => void;
}) {
  return (
    <div className="flex h-full flex-col bg-[#075e46] text-white">
      <div className="flex h-20 shrink-0 items-center gap-3 border-b border-white/10 px-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-xl font-extrabold text-[#075e46]">
          B
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-tight">
            Bechedaw
          </h1>

          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-green-100">
            Administration
          </p>
        </div>
      </div>

      <div className="px-5 pb-2 pt-7">
        <p className="px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-green-200/70">
          Main Navigation
        </p>
      </div>

      <nav
        aria-label="Admin navigation"
        className="flex-1 space-y-1 overflow-y-auto px-4 pb-5"
      >
        {navigationItems.map((item) => {
          const active = isNavigationItemActive(
            pathname,
            item.href
          );

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                active
                  ? "bg-white text-[#075e46] shadow-md"
                  : "text-green-50 hover:bg-white/10 hover:text-white"
              }`}
            >
              <AdminIcon
                name={item.icon}
                className={`h-5 w-5 shrink-0 ${
                  active
                    ? "text-[#075e46]"
                    : "text-green-100 group-hover:text-white"
                }`}
              />

              <span>{item.label}</span>

              {active && (
                <span className="ml-auto h-2 w-2 rounded-full bg-[#16865d]" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-5">
        <div className="rounded-xl bg-white/10 p-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15">
              <AdminIcon name="overview" className="h-4 w-4" />
            </div>

            <p className="text-xs font-semibold text-white">
              Admin Workspace
            </p>
          </div>

          <p className="mt-2 text-[11px] leading-5 text-green-100/80">
            Manage your marketplace from one place.
          </p>
        </div>

        <p className="mt-4 text-center text-[10px] text-green-100/60">
          Bechedaw Admin Panel
        </p>
      </div>
    </div>
  );
}

function AdminDashboardShell({
  children
}: {
  children: ReactNode;
}) {
  const pathname = usePathname() ?? "/dashboard/admin";

  const [mobileSidebarOpen, setMobileSidebarOpen] =
    useState(false);

  const { data } = useAuth();

  const profile = data?.user as AdminProfile | undefined;

  const adminName =
    profile?.name?.trim() || "Administrator";

  const adminEmail =
    profile?.email || "Admin Account";

  const adminInitial =
    adminName.charAt(0).toUpperCase();

  const activeItem = navigationItems.find((item) =>
    isNavigationItemActive(pathname, item.href)
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMobileSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileSidebarOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileSidebarOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [mobileSidebarOpen]);

  const closeMobileSidebar = () => {
    setMobileSidebarOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-[#f5f7f5]">
      <aside className="sticky top-0 hidden h-screen w-[270px] shrink-0 lg:block">
        <SidebarContent
          pathname={pathname}
          onNavigate={closeMobileSidebar}
        />
      </aside>

      {mobileSidebarOpen && (
        <>
          <button
            type="button"
            aria-label="Close navigation overlay"
            onClick={closeMobileSidebar}
            className="fixed inset-0 z-40 cursor-default bg-black/50 lg:hidden"
          />

          <aside
            id="admin-mobile-sidebar"
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation"
            className="fixed inset-y-0 left-0 z-50 w-[280px] shadow-2xl lg:hidden"
          >
            <div className="relative h-full">
              <button
                type="button"
                aria-label="Close sidebar"
                onClick={closeMobileSidebar}
                className="absolute right-3 top-5 z-10 rounded-lg p-2 text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <AdminIcon name="close" />
              </button>

              <SidebarContent
                pathname={pathname}
                onNavigate={closeMobileSidebar}
              />
            </div>
          </aside>
        </>
      )}

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-[76px] shrink-0 items-center border-b border-gray-200 bg-white px-4 shadow-sm sm:px-6 lg:px-8">
          <button
            type="button"
            aria-label="Open navigation"
            aria-expanded={mobileSidebarOpen}
            aria-controls="admin-mobile-sidebar"
            onClick={() => setMobileSidebarOpen(true)}
            className="mr-3 rounded-lg border border-gray-200 p-2 text-gray-700 transition hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#075e46] lg:hidden"
          >
            <AdminIcon name="menu" />
          </button>

          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold text-[#103f32] sm:text-xl">
              {activeItem?.label || "Admin Dashboard"}
            </h2>

            <p className="hidden text-xs text-gray-500 sm:block">
              Bechedaw Marketplace Administration
            </p>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="max-w-[160px] truncate text-sm font-semibold text-gray-800">
                {adminName}
              </p>

              <p className="max-w-[160px] truncate text-xs text-gray-500">
                {adminEmail}
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#075e46] text-sm font-bold text-white ring-4 ring-green-50">
              {adminInitial}
            </div>

            <span className="hidden rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-[#075e46] md:inline-flex">
              Administrator
            </span>
          </div>
        </header>

        <main className="w-full flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1600px]">
            {children}
          </div>
        </main>

        <footer className="border-t border-gray-200 bg-white px-6 py-4">
          <div className="flex flex-col justify-between gap-2 text-xs text-gray-500 sm:flex-row">
            <p>
              © {new Date().getFullYear()} Bechedaw.com. All rights reserved.
            </p>

            <p>Admin Management Panel</p>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children
}: {
  children: ReactNode;
}) {
  return (
    <RoleGuard requiredRole="admin">
      <AdminDashboardShell>
        {children}
      </AdminDashboardShell>
    </RoleGuard>
  );
}
