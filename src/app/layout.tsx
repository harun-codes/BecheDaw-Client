import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

import { AuthProvider } from "@/components/providers/auth-provider";
import Navbar from "@/components/layout/navbar";
import Footer from "@/components/layout/footer";
import PublicLayout from "@/components/layout/public-layout";
import AIShoppingAssistant from "@/components/ai/ai-shopping-assistant";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"]
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"]
});

export const metadata: Metadata = {
  title: "Bechedaw.com | Community Buy & Sell Marketplace",
  description:
    "A community marketplace for buying and selling pre-owned goods."
};

export default function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          <PublicLayout
            navbar={<Navbar />}
            footer={<Footer />}
          >
            {children}
          </PublicLayout>

          <AIShoppingAssistant />
        </AuthProvider>
      </body>
    </html>
  );
}