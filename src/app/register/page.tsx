
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

type RegistrationType = "buy" | "sell";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [registrationType, setRegistrationType] =
    useState<RegistrationType>("buy");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (name.trim().length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (
      password.length < 6 ||
      !/[A-Z]/.test(password) ||
      !/[a-z]/.test(password)
    ) {
      setError(
        "Password must contain at least 6 characters, one uppercase and one lowercase letter."
      );
      return;
    }

    if (!profileImage.trim()) {
      setError("Profile image URL is required.");
      return;
    }

    try {
      new URL(profileImage.trim());
    } catch {
      setError("Please enter a valid profile image URL.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        image: profileImage.trim(),
        registrationType
      };

      const { error: authError } = await authClient.signUp.email(
        payload as Parameters<typeof authClient.signUp.email>[0]
      );

      if (authError) {
        setError(authError.message || "Registration failed.");
        return;
      }

      setSuccess(
        registrationType === "sell"
          ? "Registration successful! Your seller account is pending admin approval."
          : "Registration successful! Your buyer account has been created."
      );

      setName("");
      setEmail("");
      setPassword("");
      setProfileImage("");
      setRegistrationType("buy");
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
                Community Marketplace
              </p>

              <h1 className="mt-5 text-5xl font-bold leading-tight">
                Give good things a second life.
              </h1>

              <p className="mt-6 max-w-sm text-base leading-7 text-gray-200">
                Join a community where people discover affordable products,
                sell what they no longer need, and build trust through
                verified transactions.
              </p>
            </div>
          </div>

          <p className="text-sm text-gray-300">
            Buy smarter. Sell easier. Build community.
          </p>
        </section>

        <section className="px-6 py-10 sm:px-12 lg:py-14">
          <div className="mx-auto max-w-md">
            <Link
              href="/"
              className="text-2xl font-bold tracking-tight text-[#103f32] lg:hidden"
            >
              Bechedaw.
            </Link>

            <div className="mt-8 lg:mt-0">
              <p className="text-sm font-semibold uppercase tracking-widest text-[#43836a]">
                Get Started
              </p>

              <h2 className="mt-2 text-3xl font-bold text-gray-900">
                Create your account
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Join Bechedaw and start buying or selling today.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Full Name
                </label>

                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                  minLength={2}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#276b51] focus:ring-2 focus:ring-[#276b51]/10"
                />
              </div>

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
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#276b51] focus:ring-2 focus:ring-[#276b51]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="profileImage"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Profile Image URL
                </label>

                <input
                  id="profileImage"
                  type="url"
                  value={profileImage}
                  onChange={(e) => setProfileImage(e.target.value)}
                  placeholder="https://example.com/profile.jpg"
                  required
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#276b51] focus:ring-2 focus:ring-[#276b51]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-900 outline-none transition focus:border-[#276b51] focus:ring-2 focus:ring-[#276b51]/10"
                />

                <p className="mt-2 text-xs text-gray-500">
                  Minimum 6 characters, including uppercase and lowercase letters.
                </p>
              </div>

              <div>
                <p className="mb-3 text-sm font-semibold text-gray-700">
                  I want to
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <label
                    className={`cursor-pointer rounded-xl border p-4 transition ${
                      registrationType === "buy"
                        ? "border-[#276b51] bg-[#edf5ef] ring-1 ring-[#276b51]"
                        : "border-gray-200 bg-white hover:border-gray-400"
                    }`}
                  >
                    <input
                      type="radio"
                      name="registrationType"
                      value="buy"
                      checked={registrationType === "buy"}
                      onChange={() => setRegistrationType("buy")}
                      className="sr-only"
                    />

                    <span className="block text-sm font-bold text-gray-900">
                      Buy Products
                    </span>

                    <span className="mt-1 block text-xs text-gray-500">
                      Find and purchase items
                    </span>
                  </label>

                  <label
                    className={`cursor-pointer rounded-xl border p-4 transition ${
                      registrationType === "sell"
                        ? "border-[#276b51] bg-[#edf5ef] ring-1 ring-[#276b51]"
                        : "border-gray-200 bg-white hover:border-gray-400"
                    }`}
                  >
                    <input
                      type="radio"
                      name="registrationType"
                      value="sell"
                      checked={registrationType === "sell"}
                      onChange={() => setRegistrationType("sell")}
                      className="sr-only"
                    />

                    <span className="block text-sm font-bold text-gray-900">
                      Sell Products
                    </span>

                    <span className="mt-1 block text-xs text-gray-500">
                      Start selling your items
                    </span>
                  </label>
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

              {success && (
                <div
                  role="status"
                  className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
                >
                  {success}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-[#103f32] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#185944] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating Account..." : "Create Account"}
              </button>
            </form>

            
            <div className="mt-8 text-center">
              <p className="text-sm text-gray-500">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[#276b51] hover:underline"
                >
                  Log In
                </Link>
              </p>
            </div>

        
          </div>
        </section>
      </div>
    </main>
  );
}
