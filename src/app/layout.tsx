import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

import { AuthProvider } from "@/components/providers/auth-provider";
import ToastProvider from "@/components/providers/toast-provider";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import PublicLayout from "@/components/layout/public-layout";
import AIShoppingAssistant from "@/components/ai/ai-shopping-assistant";
import ScrollToTop from "@/components/shared/scroll-to-top";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Bechedaw.com | Community Buy & Sell Marketplace",
  description:
    "A community marketplace for buying and selling pre-owned goods.",
};

function LayoutFallback() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="flex min-h-screen items-center justify-center bg-[#f7faf8]"
    >
      <div className="flex flex-col items-center gap-4">
        <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-emerald-100 border-t-[#075e46]" />

        <p className="text-sm font-medium text-slate-500">
          Loading Bechedaw...
        </p>
      </div>
    </div>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          <ToastProvider />

          <Suspense fallback={<LayoutFallback />}>
            <PublicLayout navbar={<Navbar />} footer={<Footer />}>
              {children}
            </PublicLayout>
          </Suspense>

          <Suspense fallback={null}>
            <AIShoppingAssistant />
          </Suspense>

          <Suspense fallback={null}>
            <ScrollToTop />
          </Suspense>
        </AuthProvider>
      </body>
    </html>
  );
}
