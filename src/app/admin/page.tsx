import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AdminDashboardFallback,
  AdminDashboardWithParams,
} from "@/features/admin/components/admin-dashboard";

export const metadata: Metadata = {
  title: "Admin Dashboard | OpenCom 2026",
  description: "แดชบอร์ดผู้ดูแลระบบสำหรับติดตามจำนวนผู้สมัคร คิว Q&A และรายชื่อผู้ลงทะเบียน Workshop",
};

export default function AdminPage() {
  return (
    <Suspense fallback={<AdminDashboardFallback />}>
      <AdminDashboardWithParams />
    </Suspense>
  );
}
