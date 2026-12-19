"use client";

import {
  Suspense,
  useState,
  type ReactNode
} from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { RoleGuard } from "@/components/auth/role-guard";
import { useAuth } from "@/components/providers/auth-provider";

const basePath = "/dashboard/user";

type IconName =
  | "dashboard"
  | "orders"
  | "payments"
  | "heart"
  | "star"
  | "store"
  | "profile"
  | "home"
  | "menu"
  | "close";

const iconPaths: Record<IconName, string[]> = {
  dashboard: [
    "M3 3h7v7H3z",
    "M14 3h7v7h-7z",
    "M3 14h7v7H3z",
    "M14 14h7v7h-7z"
  ],

  orders: [
    "M4 8h16l-1 13H5L4 8Z",
    "M9 8V6a3 3 0 0 1 6 0v2"
  ],

  payments: [
    "M5 4h14a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3Z",
    "M2 9h20",
    "M6 15h4",
    "M13 15h2"
  ],

  heart: [
    "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"
  ],

  star: [
    "m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z"
  ],

  store: [
    "M3 9l2-6h14l2 6",
    "M3 9v2a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0V9",
    "M5 14v7h14V14",
    "M10 21v-6h4v6"
  ],

  profile: [
    "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
    "M4 21a8 8 0 0 1 16 0"
  ],

  home: [
    "m3 10 9-7 9 7",
    "M5 9v12h14V9",
    "M9 21v-7h6v7"
  ],

  menu: [
    "M4 6h16",
    "M4 12h16",
    "M4 18h16"
  ],

  close: [
    "m6 6 12 12",
    "M18 6 6 18"
  ]
};

function Icon({
  name,
  className = "h-5 w-5"
}: {
  name: IconName;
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
      {iconPaths[name].map((path, index) => (
        <path key={index} d={path} />
      ))}
    </svg>
  );
}

type NavigationItem = {
  label: string;
  href: string;
  icon: IconName;
  enabled: boolean;
};

const navigation: NavigationItem[] = [
  {
    label: "Overview",
    href: basePath,
    icon: "dashboard",
    enabled: true
  },
  {
    label: "My Orders",
    href: `${basePath}/orders`,
    icon: "orders",
    enabled: true
  },
  {
    label: "Payment History",
    href: `${basePath}/payments`,
    icon: "payments",
    enabled: true
  },
  {
    label: "My Wishlist",
    href: `${basePath}/wishlist`,
    icon: "heart",
    enabled: true
  },
  {
    label: "My Reviews",
    href: `${basePath}/reviews`,
    icon: "star",
    enabled: true
  },
  {
    label: "Become a Seller",
    href: `${basePath}/become-seller`,
    icon: "store",
    enabled: true
  },
  {
    label: "My Profile",
    href: `${basePath}/profile`,
    icon: "profile",
    enabled: true
  }
];

function BuyerSidebar({
  pathname,
  onNavigate
}: {
  pathname: string;
  onNavigate: () => void;
}) {
  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[#103f32] text-white">
      <div className="border-b border-white/10 px-6 py-7">
        <Link
          href={basePath}
          onClick={onNavigate}
          className="flex items-center gap-3"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
            <Icon
              name="orders"
              className="h-6 w-6"
            />
          </span>

          <div>
            <p className="text-xl font-extrabold tracking-tight">
              Bechedaw
            </p>

            <p className="mt-1 text-[10px] font-semibold uppercase tracking-widest text-emerald-100/80">
              Buyer Dashboard
            </p>
          </div>
        </Link>
      </div>

      <div className="flex-1 px-4 py-7">
        <p className="mb-4 px-3 text-[11px] font-bold uppercase tracking-widest text-emerald-100/60">
          Marketplace Account
        </p>

        <nav
          aria-label="Buyer dashboard navigation"
          className="space-y-2"
        >
          {navigation.map((item) => {
            const active =
              item.href === basePath
                ? pathname === basePath
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);

            if (!item.enabled) {
              return (
                <span
                  key={item.href}
                  aria-disabled="true"
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-emerald-100/50"
                >
                  <Icon name={item.icon} />

                  <span className="flex-1">
                    {item.label}
                  </span>

                  <span className="text-[10px]">
                    Soon
                  </span>
                </span>
              );
            }

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-white text-[#075e46] shadow-sm"
                    : "text-emerald-50/90 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon name={item.icon} />

                <span className="flex-1">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 p-4">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
        >
          <Icon name="home" />

          Back to Marketplace
        </Link>
      </div>
    </div>
  );
}

function BuyerDashboardShell({
  children
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();

  const [menuOpen, setMenuOpen] = useState(false);

  const [failedImage, setFailedImage] = useState("");

  const { data: session } = useAuth();

  const user = session?.user;

  const name = user?.name?.trim() || "Buyer";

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

  const currentPage =
    navigation.find(
      (item) =>
        item.href === basePath
          ? pathname === basePath
          : pathname === item.href ||
            pathname.startsWith(`${item.href}/`)
    )?.label || "Buyer Dashboard";

  return (
    <div className="min-h-screen bg-[#f5f7f5] text-slate-900">
      <div className="mx-auto flex min-h-screen w-full max-w-[1920px]">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 lg:block">
          <BuyerSidebar
            pathname={pathname}
            onNavigate={() => setMenuOpen(false)}
          />
        </aside>

        {menuOpen && (
          <div className="fixed inset-0 z-[100] lg:hidden">
            <button
              type="button"
              aria-label="Close navigation"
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
                <Icon name="close" />
              </button>

              <BuyerSidebar
                pathname={pathname}
                onNavigate={() => setMenuOpen(false)}
              />
            </aside>
          </div>
        )}

        <div className="min-w-0 flex-1">
          <header className="flex min-h-20 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-4 sm:px-7">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                aria-label="Open dashboard navigation"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-[#075e46] transition hover:bg-emerald-50 lg:hidden"
              >
                <Icon name="menu" />
              </button>

              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  Buyer Workspace
                </p>

                <h1 className="truncate text-lg font-extrabold text-slate-900 sm:text-xl">
                  {currentPage}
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
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#e8fff2] font-extrabold text-[#075e46]">
                  {name.charAt(0).toUpperCase()}
                </span>
              )}

              <div className="hidden min-w-0 sm:block">
                <p className="max-w-40 truncate text-sm font-bold text-slate-900">
                  {name}
                </p>

                <p className="max-w-40 truncate text-xs text-slate-500">
                  {email || "Buyer Account"}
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

export default function BuyerDashboardLayout({
  children
}: {
  children: ReactNode;
}) {
  return (
    <RoleGuard requiredRole="user">
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center bg-[#f5f7f5]">
            <p className="text-sm font-semibold text-[#075e46]">
              Loading dashboard...
            </p>
          </div>
        }
      >
        <BuyerDashboardShell>
          {children}
        </BuyerDashboardShell>
      </Suspense>
    </RoleGuard>
  );
}