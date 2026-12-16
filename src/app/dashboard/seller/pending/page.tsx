
import { RoleGuard } from "@/components/auth/role-guard";
import Link from "next/link";

export default function PendingSellerPage() {
  return (
    <RoleGuard requiredRole="seller-pending">
      <main className="flex min-h-screen items-center justify-center bg-[#f5f7f5] px-4 py-12">
        <div className="w-full max-w-lg rounded-3xl bg-white p-8 text-center shadow-lg">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
            <span className="text-3xl text-amber-600">!</span>
          </div>

          <p className="mt-6 text-sm font-semibold uppercase tracking-widest text-[#43836a]">
            Seller Application
          </p>

          <h1 className="mt-3 text-2xl font-bold text-[#103f32]">
            Approval Pending
          </h1>

          <p className="mt-4 text-sm leading-7 text-gray-600">
            Your seller account is awaiting administrator approval.
            You will be able to access seller features once your
            application has been approved.
          </p>

          <Link
            href="/"
            className="mt-7 inline-flex rounded-xl bg-[#103f32] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#185944]"
          >
            Return to Homepage
          </Link>
        </div>
      </main>
    </RoleGuard>
  );
}
