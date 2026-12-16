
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

function getDashboardPath(user: AuthUser): string {
  if (user.role === "admin") {
    return "/dashboard/admin";
  }

  if (user.role === "user") {
    return "/dashboard/user";
  }

  if (user.role === "seller") {
    return user.sellerStatus === "approved"
      ? "/dashboard/seller"
      : "/dashboard/seller/pending";
  }

  return "/login";
}

function hasAccess(user: AuthUser, requiredRole: RequiredRole): boolean {
  if (requiredRole === "seller-pending") {
    return user.role === "seller" && user.sellerStatus !== "approved";
  }

  if (requiredRole === "seller") {
    return user.role === "seller" && user.sellerStatus === "approved";
  }

  return user.role === requiredRole;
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

  useEffect(() => {
    if (isPending) {
      return;
    }

    if (!user) {
      router.replace("/login");
      return;
    }

    if (!allowed) {
      router.replace(getDashboardPath(user));
    }
  }, [
    isPending,
    user?.id,
    user?.role,
    user?.sellerStatus,
    allowed,
    router
  ]);

  if (error) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <p className="text-sm text-red-600">
          Unable to verify your authentication session.
        </p>
      </main>
    );
  }

  if (isPending || !user || !allowed) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-[#103f32]" />
          <p className="text-sm font-medium text-gray-600">
            Verifying your access...
          </p>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
