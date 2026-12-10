import { Suspense, type ReactNode } from "react";
import {
  AdminRouteGuard,
  AdminRouteGuardFallback,
} from "@/features/admin/components/admin-route-guard";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AdminRouteGuardFallback />}>
      <AdminRouteGuard>{children}</AdminRouteGuard>
    </Suspense>
  );
}
