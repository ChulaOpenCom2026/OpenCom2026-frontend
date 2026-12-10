import type { Metadata } from "next";
import { AdminHubPage } from "@/features/admin/components/admin-hub-page";
import { AdminRouteGuard } from "@/features/admin/components/admin-route-guard";

export const metadata: Metadata = {
  title: "Admin | OpenCom 2026",
  description: "ศูนย์รวมเครื่องมือจัดการระบบสำหรับผู้ดูแลงาน OpenCom CU 2026",
};

export default function AdminPage() {
  return (
    <AdminRouteGuard>
      <AdminHubPage />
    </AdminRouteGuard>
  );
}
