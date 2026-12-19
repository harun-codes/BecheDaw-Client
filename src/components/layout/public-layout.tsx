
"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type PublicLayoutProps = {
  children: ReactNode;
  navbar: ReactNode;
  footer: ReactNode;
};

export default function PublicLayout({
  children,
  navbar,
  footer
}: PublicLayoutProps) {
  const pathname = usePathname();

  const isDashboard =
    pathname === "/dashboard" ||
    pathname.startsWith("/dashboard/");

  if (isDashboard) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col">
      {navbar}

      <div className="flex-1">
        {children}
      </div>

      {footer}
    </div>
  );
}
