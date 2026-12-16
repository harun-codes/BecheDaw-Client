
import { RoleGuard } from "@/components/auth/role-guard";

export default function AdminDashboardPage() {
  return (
    <RoleGuard requiredRole="admin">
      <main className="min-h-screen bg-[#f5f7f5] p-8">
        <div className="mx-auto max-w-6xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-[#43836a]">
            Administration
          </p>
          <h1 className="mt-2 text-3xl font-bold text-[#103f32]">
            Admin Dashboard
          </h1>
          <p className="mt-3 text-gray-600">
            Your administrator account is authenticated successfully.
          </p>
        </div>
      </main>
    </RoleGuard>
  );
}
