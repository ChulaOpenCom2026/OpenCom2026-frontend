import type { Metadata } from "next";
import { InDevelopmentPage } from "@/components/page/in-development-page/in-development-page";
import { AdminRouteGuard } from "@/features/admin/components/admin-route-guard";

export const metadata: Metadata = {
  title: "Dashboard | Admin | OpenCom 2026",
  description: "แดชบอร์ดภาพรวมสถิติและการติดตามงานสำหรับผู้ดูแลระบบ OpenCom CU 2026",
};

export default function AdminDashboardPage() {
  return (
    <AdminRouteGuard>
      <InDevelopmentPage
        title="Admin Dashboard"
        description="หน้าแดชบอร์ดภาพรวมและสถิติภายในงานสำหรับผู้ดูแลระบบกำลังอยู่ในระหว่างการพัฒนา"
        iconSrc="/images/navbar/admin-active.svg"
        backHref="/admin"
        backLabel="กลับหน้า Admin"
      />
    </AdminRouteGuard>
  );
}
