
import { RoleGuard } from "@/components/auth/role-guard";
import SellerApplicationForm from "@/components/seller/seller-application-form";

export default function PendingSellerPage() {
  return (
    <RoleGuard requiredRole="seller-pending">
      <SellerApplicationForm />
    </RoleGuard>
  );
}
