
import Link from "next/link";
import { RoleGuard } from "@/components/auth/role-guard";

export default function UserDashboardPage() {
  return (
    <RoleGuard requiredRole="user">
      <main className="min-h-screen bg-[#f5f7f5] p-8">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#43836a]">
            Buyer Dashboard
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#103f32]">
            Welcome to Bechedaw
          </h1>

          <p className="mt-3 text-gray-600">
            Your buyer account is authenticated successfully.
          </p>

          <section className="mt-8 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#103f32]">
              Want to start selling?
            </h2>

            <p className="mt-2 text-sm text-gray-600">
              Apply to become a verified seller and list your
              pre-owned products on Bechedaw.com.
            </p>

            <Link
              href="/dashboard/user/become-seller"
              className="mt-5 inline-flex rounded-xl bg-[#103f32] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#185944]"
            >
              Become a Seller
            </Link>
          </section>
        </div>
      </main>
    </RoleGuard>
  );
}
