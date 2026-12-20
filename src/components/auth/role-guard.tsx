"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";

type UserRole = "admin" | "user" | "seller";

type RequiredRole = UserRole | "seller-pending";

type AuthUser = {
  id: string;
  role?: UserRole;
  sellerStatus?: string;
};

type RoleGuardProps = {
  requiredRole: RequiredRole;
  children: ReactNode;
};

function hasAccess(
  user: AuthUser,
  requiredRole: RequiredRole
): boolean {
  if (requiredRole === "seller-pending") {
    return (
      user.role === "seller" &&
      user.sellerStatus !== "approved"
    );
  }

  if (requiredRole === "seller") {
    return (
      user.role === "seller" &&
      user.sellerStatus === "approved"
    );
  }

  return user.role === requiredRole;
}

function getRedirectPath(
  user: AuthUser,
  requiredRole: RequiredRole
): string {
  if (
    user.role === "seller" &&
    requiredRole === "seller" &&
    user.sellerStatus !== "approved"
  ) {
    return "/dashboard/seller/pending";
  }

  if (
    user.role === "seller" &&
    requiredRole === "seller-pending" &&
    user.sellerStatus === "approved"
  ) {
    return "/dashboard/seller";
  }

  return "/unauthorized";
}

export function RoleGuard({
  requiredRole,
  children
}: RoleGuardProps) {
  const router = useRouter();
  const { data, isPending, error } = useAuth();

  const user = data?.user as AuthUser | undefined;

  const allowed = user
    ? hasAccess(user, requiredRole)
    : false;

  const redirectPath = !user
    ? "/login"
    : !allowed
      ? getRedirectPath(user, requiredRole)
      : null;

  useEffect(() => {
    if (isPending || error || !redirectPath) {
      return;
    }

    router.replace(redirectPath);
  }, [isPending, error, redirectPath, router]);

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7faf8] px-4">
        <div className="w-full max-w-sm rounded-3xl border border-red-100 bg-white p-8 text-center shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            Authentication failed
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Unable to verify your authentication session.
            Please try again.
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 cursor-pointer rounded-xl bg-[#075e46] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#064b39]"
          >
            Try Again
          </button>
        </div>
      </main>
    );
  }

  if (isPending || !user || !allowed) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7faf8]">
        <div
          role="status"
          className="flex flex-col items-center gap-4"
        >
          <div className="h-11 w-11 animate-spin rounded-full border-4 border-emerald-100 border-t-[#075e46]" />

          <p className="text-sm font-medium text-slate-600">
            Verifying your access...
          </p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}