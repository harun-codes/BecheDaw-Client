
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "@/lib/api-client";
import { RoleGuard } from "@/components/auth/role-guard";
import Link from "next/link";

type DashboardStats = {
    totalUsers: number;
    totalSellers: number;
    approvedSellers: number;
    pendingSellers: number;
    suspendedOrBannedSellers: number;
    totalListings: number;
    totalOrders: number;
};

type DashboardResponse = {
    success: boolean;
    message: string;
    stats: DashboardStats;
    generatedAt: string;
};

type IconName = "users" | "store" | "package" | "cart";

const numberFormat = new Intl.NumberFormat("en-US");

function DashboardIcon({
    name,
    className = "h-6 w-6"
}: {
    name: IconName;
    className?: string;
}) {
    const icons = {
        users: (
            <>
                <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="10" cy="7" r="4" />
                <path d="M20 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </>
        ),
        store: (
            <>
                <path d="M3 10h18" />
                <path d="M5 10v10h14V10" />
                <path d="M3 10 5 4h14l2 6" />
                <path d="M9 20v-6h6v6" />
            </>
        ),
        package: (
            <>
                <path d="m12 3 9 5-9 5-9-5 9-5Z" />
                <path d="M3 8v9l9 5 9-5V8" />
                <path d="M12 13v9" />
            </>
        ),
        cart: (
            <>
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </>
        )
    };

    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            {icons[name]}
        </svg>
    );
}

function formatDate(value: string | null) {
    if (!value) return "Not available";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "Not available";
    }

    return new Intl.DateTimeFormat("en-BD", {
        dateStyle: "medium",
        timeStyle: "short"
    }).format(date);
}

function StatCard({
    title,
    value,
    description,
    icon,
    color,
    loading
}: {
    title: string;
    value: number | undefined;
    description: string;
    icon: IconName;
    color: "green" | "blue" | "purple" | "orange";
    loading: boolean;
}) {
    const colors = {
        green: {
            icon: "bg-emerald-50 text-emerald-700",
            accent: "bg-emerald-600"
        },
        blue: {
            icon: "bg-blue-50 text-blue-700",
            accent: "bg-blue-600"
        },
        purple: {
            icon: "bg-purple-50 text-purple-700",
            accent: "bg-purple-600"
        },
        orange: {
            icon: "bg-orange-50 text-orange-700",
            accent: "bg-orange-600"
        }
    };

    return (
        <div className="group relative overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-medium text-gray-500">
                        {title}
                    </p>

                    {loading ? (
                        <div className="mt-4 h-9 w-20 animate-pulse rounded-md bg-gray-100" />
                    ) : (
                        <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#103f32]">
                            {numberFormat.format(value ?? 0)}
                        </h2>
                    )}

                    <p className="mt-3 text-xs text-gray-500">
                        {description}
                    </p>
                </div>

                <div className={`rounded-xl p-3 ${colors[color].icon}`}>
                    <DashboardIcon name={icon} />
                </div>
            </div>

            <div
                className={`absolute bottom-0 left-0 h-1 w-full opacity-0 transition-opacity group-hover:opacity-100 ${colors[color].accent}`}
            />
        </div>
    );
}

function SectionHeading({
    title,
    description
}: {
    title: string;
    description: string;
}) {
    return (
        <div>
            <h2 className="text-lg font-bold text-[#103f32]">
                {title}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
                {description}
            </p>
        </div>
    );
}

export default function AdminDashboardPage() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [generatedAt, setGeneratedAt] = useState<string | null>(null);

    const fetchStats = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const result = await apiRequest<DashboardResponse>(
                "/admin/dashboard/stats"
            );

            if (!result.success || !result.stats) {
                throw new Error(
                    result.message || "Unable to load dashboard statistics"
                );
            }

            setStats(result.stats);
            setGeneratedAt(result.generatedAt ?? null);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong while loading dashboard data"
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void fetchStats();
    }, [fetchStats]);

    const sellerBreakdown = useMemo(() => {
        if (!stats) return [];

        const other = Math.max(
            0,
            stats.totalSellers -
            stats.approvedSellers -
            stats.pendingSellers -
            stats.suspendedOrBannedSellers
        );

        const items = [
            {
                label: "Approved Sellers",
                value: stats.approvedSellers,
                color: "bg-emerald-500",
                dot: "bg-emerald-500"
            },
            {
                label: "Pending Sellers",
                value: stats.pendingSellers,
                color: "bg-amber-400",
                dot: "bg-amber-400"
            },
            {
                label: "Suspended / Banned",
                value: stats.suspendedOrBannedSellers,
                color: "bg-red-500",
                dot: "bg-red-500"
            },
            {
                label: "Rejected / Other",
                value: other,
                color: "bg-gray-400",
                dot: "bg-gray-400"
            }
        ];

        return items.map((item) => ({
            ...item,
            percentage:
                stats.totalSellers > 0
                    ? (item.value / stats.totalSellers) * 100
                    : 0
        }));
    }, [stats]);

    const marketplaceMaximum = Math.max(
        stats?.totalListings ?? 0,
        stats?.totalOrders ?? 0,
        1
    );

    return (
        <RoleGuard requiredRole="admin">
            <main className="min-h-full bg-[#f5f7f5] p-4 sm:p-6 lg:p-8">
                <div className="mx-auto max-w-7xl space-y-7">

                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>



                            <h1 className="mt-2 text-2xl font-bold text-[#103f32] sm:text-3xl">
                                Dashboard Overview
                            </h1>
                            <Link href="/" className="text-2xl font-bold tracking-tight text-[#103f32] lg:hidden">
                                Back to Home
                            </Link>

                            <p className="mt-2 text-sm text-gray-500 sm:text-base">
                                Monitor your marketplace performance and activities.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => void fetchStats()}
                            disabled={loading}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold text-[#103f32] shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <svg
                                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <path d="M20 7v5h-5" />
                                <path d="M4 17v-5h5" />
                                <path d="M5.6 9a7 7 0 0 1 12-2L20 12" />
                                <path d="M18.4 15a7 7 0 0 1-12 2L4 12" />
                            </svg>
                            {loading ? "Refreshing..." : "Refresh Data"}
                        </button>
                    </div>

                    {error && (
                        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="font-semibold text-red-700">
                                    Unable to load dashboard data
                                </p>
                                <p className="mt-1 text-sm text-red-600">
                                    {error}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => void fetchStats()}
                                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                            >
                                Try Again
                            </button>
                        </div>
                    )}

                    <section>
                        <div className="mb-4 flex items-center justify-between">
                            <SectionHeading
                                title="Platform Statistics"
                                description="An overview of your marketplace accounts and records."
                            />

                            <span className="hidden rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 sm:inline-flex">
                                Live API Data
                            </span>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                            <StatCard
                                title="Total Users"
                                value={stats?.totalUsers}
                                description="Registered buyer accounts"
                                icon="users"
                                color="blue"
                                loading={loading && !stats}
                            />

                            <StatCard
                                title="Total Sellers"
                                value={stats?.totalSellers}
                                description="Registered seller accounts"
                                icon="store"
                                color="green"
                                loading={loading && !stats}
                            />

                            <StatCard
                                title="Total Listings"
                                value={stats?.totalListings}
                                description="Marketplace product listings"
                                icon="package"
                                color="purple"
                                loading={loading && !stats}
                            />

                            <StatCard
                                title="Total Orders"
                                value={stats?.totalOrders}
                                description="Marketplace orders"
                                icon="cart"
                                color="orange"
                                loading={loading && !stats}
                            />
                        </div>
                    </section>

                    <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                            <SectionHeading
                                title="Seller Distribution"
                                description="Seller accounts grouped by their current status."
                            />

                            <div className="mt-7">
                                <div className="flex items-end justify-between">
                                    <div>
                                        <p className="text-sm text-gray-500">
                                            Total Sellers
                                        </p>
                                        <p className="mt-1 text-3xl font-bold text-[#103f32]">
                                            {loading && !stats
                                                ? "..."
                                                : numberFormat.format(stats?.totalSellers ?? 0)}
                                        </p>
                                    </div>

                                    <span className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                                        Seller Overview
                                    </span>
                                </div>

                                <div className="mt-6 flex h-4 w-full overflow-hidden rounded-full bg-gray-100">
                                    {sellerBreakdown.map((item) => (
                                        <div
                                            key={item.label}
                                            className={`${item.color} transition-all duration-500`}
                                            style={{
                                                width: `${item.percentage}%`
                                            }}
                                            title={`${item.label}: ${item.value}`}
                                        />
                                    ))}
                                </div>

                                <div className="mt-7 space-y-5">
                                    {sellerBreakdown.map((item) => (
                                        <div key={item.label}>
                                            <div className="mb-2 flex items-center justify-between gap-3">
                                                <div className="flex items-center gap-2">
                                                    <span className={`h-2.5 w-2.5 rounded-full ${item.dot}`} />
                                                    <span className="text-sm font-medium text-gray-600">
                                                        {item.label}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-3">
                                                    <span className="text-sm font-bold text-[#103f32]">
                                                        {loading && !stats
                                                            ? "..."
                                                            : numberFormat.format(item.value)}
                                                    </span>
                                                    <span className="w-12 text-right text-xs text-gray-400">
                                                        {item.percentage.toFixed(0)}%
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                                                <div
                                                    className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                                                    style={{
                                                        width: `${item.percentage}%`
                                                    }}
                                                />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                            <SectionHeading
                                title="Marketplace Overview"
                                description="Current marketplace inventory and order records."
                            />

                            <div className="mt-7 space-y-7">
                                <div>
                                    <div className="mb-3 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="rounded-xl bg-purple-50 p-3 text-purple-700">
                                                <DashboardIcon name="package" />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-gray-800">
                                                    Product Listings
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    Total registered listings
                                                </p>
                                            </div>
                                        </div>

                                        <span className="text-2xl font-bold text-[#103f32]">
                                            {loading && !stats
                                                ? "..."
                                                : numberFormat.format(stats?.totalListings ?? 0)}
                                        </span>
                                    </div>

                                    <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                                        <div
                                            className="h-full rounded-full bg-purple-500 transition-all duration-500"
                                            style={{
                                                width: `${((stats?.totalListings ?? 0) / marketplaceMaximum) * 100}%`
                                            }}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <div className="mb-3 flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="rounded-xl bg-orange-50 p-3 text-orange-700">
                                                <DashboardIcon name="cart" />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-gray-800">
                                                    Customer Orders
                                                </p>
                                                <p className="text-xs text-gray-500">
                                                    Total recorded orders
                                                </p>
                                            </div>
                                        </div>

                                        <span className="text-2xl font-bold text-[#103f32]">
                                            {loading && !stats
                                                ? "..."
                                                : numberFormat.format(stats?.totalOrders ?? 0)}
                                        </span>
                                    </div>

                                    <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                                        <div
                                            className="h-full rounded-full bg-orange-500 transition-all duration-500"
                                            style={{
                                                width: `${((stats?.totalOrders ?? 0) / marketplaceMaximum) * 100}%`
                                            }}
                                        />
                                    </div>
                                </div>

                                <div className="rounded-xl border border-dashed border-gray-200 bg-[#f8faf9] p-4">
                                    <div className="flex items-start gap-3">
                                        <div className="rounded-lg bg-emerald-50 p-2 text-emerald-700">
                                            <svg
                                                className="h-5 w-5"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <path d="M3 3v18h18" />
                                                <path d="m19 9-5 5-4-4-4 4" />
                                            </svg>
                                        </div>

                                        <div>
                                            <p className="text-sm font-semibold text-[#103f32]">
                                                Marketplace Data Summary
                                            </p>
                                            <p className="mt-1 text-xs leading-5 text-gray-500">
                                                These figures are retrieved directly from the
                                                backend and automatically update when you
                                                refresh the dashboard.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:p-6">
                            <div>
                                <h2 className="text-lg font-bold text-[#103f32]">
                                    Recent Orders
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Monitor the latest marketplace transactions.
                                </p>
                            </div>

                            <span className="w-fit rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                                Awaiting Orders API
                            </span>
                        </div>

                        <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
                            <div className="rounded-2xl bg-gray-50 p-4 text-gray-400">
                                <DashboardIcon name="cart" className="h-9 w-9" />
                            </div>

                            <h3 className="mt-4 font-semibold text-gray-700">
                                Recent Orders Not Connected Yet
                            </h3>

                            <p className="mt-2 max-w-lg text-sm leading-6 text-gray-500">
                                The current dashboard API provides the total order
                                count. The individual order retrieval API has not
                                been implemented yet. This section will display
                                recent orders once that endpoint is available.
                            </p>
                        </div>
                    </section>

                    <div className="flex flex-col justify-between gap-2 border-t border-gray-200 pt-4 text-xs text-gray-400 sm:flex-row sm:items-center">
                        <p>
                            Bechedaw Administration Dashboard
                        </p>

                        <p>
                            Last updated: {formatDate(generatedAt)}
                        </p>
                    </div>

                </div>
            </main>
        </RoleGuard>
    );
}
