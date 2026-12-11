import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AdminDashboardFallback,
  AdminDashboardWithParams,
} from "@/features/admin/components/admin-dashboard";
import { AdminRouteGuard } from "@/features/admin/components/admin-route-guard";

export const metadata: Metadata = {
  title: "Dashboard | Admin | OpenCom 2026",
  description: "แดชบอร์ดภาพรวมสถิติและการติดตามงานสำหรับผู้ดูแลระบบ OpenCom CU 2026",
};

export default function AdminDashboardPage() {
  return (
    <AdminRouteGuard>
      <Suspense fallback={<AdminDashboardFallback />}>
        <AdminDashboardWithParams />
      </Suspense>
    </AdminRouteGuard>
  );
}
