
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type UserRole = "admin" | "user" | "seller";

type SessionUser = {
  role?: UserRole;
  sellerStatus?: string;
};

function getDashboardPath(user: SessionUser): string {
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

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const { error: authError } = await authClient.signIn.email({
        email: email.trim().toLowerCase(),
        password,
        rememberMe: true
      });

      if (authError) {
        setError(authError.message || "Invalid email or password.");
        return;
      }

      const { data: sessionData, error: sessionError } =
        await authClient.getSession();

      if (sessionError || !sessionData?.user) {
        setError("Unable to retrieve your authentication session.");
        return;
      }

      const user = sessionData.user as typeof sessionData.user & SessionUser;

      const destination = getDashboardPath(user);

      if (destination === "/login") {
        setError("Your account role could not be verified.");
        return;
      }

      router.replace(destination);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#f5f7f5] px-4 py-10 sm:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl lg:grid-cols-2">
        <section className="hidden flex-col justify-between bg-[#103f32] p-12 text-white lg:flex">
          <div>
            <Link href="/" className="text-3xl font-bold tracking-tight">
              Bechedaw<span className="text-[#a8d5a0]">.</span>
            </Link>

            <div className="mt-24">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#b7d9c0]">
                Welcome Back
              </p>

              <h1 className="mt-5 text-5xl font-bold leading-tight">
                Your community marketplace awaits.
              </h1>

              <p className="mt-6 max-w-sm text-base leading-7 text-gray-200">
                Sign in to discover affordable products, manage your listings,
                track your orders, and connect with your community.
              </p>
            </div>
          </div>

          <p className="text-sm text-gray-300">
            Buy smarter. Sell easier. Build community.
          </p>
        </section>

        <section className="flex items-center px-6 py-12 sm:px-12 lg:py-16">
          <div className="mx-auto w-full max-w-md">
            <Link
              href="/"
              className="text-2xl font-bold tracking-tight text-[#103f32] lg:hidden"
            >
              Bechedaw.
            </Link>

            <div className="mt-8 lg:mt-0">
              <p className="text-sm font-semibold uppercase tracking-widest text-[#43836a]">
                Welcome Back
              </p>

              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                Login to your account
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Enter your credentials to access your account.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-9 space-y-6">
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-gray-900 outline-none transition focus:border-[#276b51] focus:ring-2 focus:ring-[#276b51]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 pr-20 text-sm text-gray-900 outline-none transition focus:border-[#276b51] focus:ring-2 focus:ring-[#276b51]/10"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#276b51] hover:text-[#103f32]"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#103f32] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#185944] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing In..." : "Login to Account"}
              </button>
            </form>

            <div className="mt-8 text-center">
              <p className="text-sm text-gray-500">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-[#276b51] hover:underline"
                >
                  Create Account
                </Link>
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
