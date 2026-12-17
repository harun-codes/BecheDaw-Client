
import { RoleGuard } from "@/components/auth/role-guard";
import SellerApplicationForm from "@/components/seller/seller-application-form";

export default function BecomeSellerPage() {
  return (
    <RoleGuard requiredRole="user">
      <SellerApplicationForm />
    </RoleGuard>
  );
}
