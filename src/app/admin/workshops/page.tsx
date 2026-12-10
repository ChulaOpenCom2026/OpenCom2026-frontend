import type { Metadata } from "next";
import { InDevelopmentPage } from "@/components/page/in-development-page/in-development-page";
import { AdminRouteGuard } from "@/features/admin/components/admin-route-guard";

export const metadata: Metadata = {
  title: "Workshop | Admin | OpenCom 2026",
  description: "หน้าจัดการรอบกิจกรรม Workshop สำหรับผู้ดูแลระบบ OpenCom CU 2026",
};

export default function AdminWorkshopsPage() {
  return (
    <AdminRouteGuard>
      <InDevelopmentPage
        title="Admin Workshop"
        description="หน้าจัดการรอบและผู้เข้าร่วม Workshop สำหรับผู้ดูแลระบบกำลังอยู่ในระหว่างการพัฒนา"
        iconSrc="/images/navbar/workshop-active.svg"
        backHref="/admin"
        backLabel="กลับหน้า Admin"
      />
    </AdminRouteGuard>
  );
}
