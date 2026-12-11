import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminRouteGuard } from "@/features/admin/components/admin-route-guard";
import {
  AdminWorkshopFallback,
  AdminWorkshopPageWithParams,
} from "@/features/admin/components/admin-workshop-page";

export const metadata: Metadata = {
  title: "ยกเลิกสิทธิ์ Workshop | Admin | OpenCom 2026",
  description: "หน้าจัดการและยกเลิกสิทธิ์ผู้ลงทะเบียน Workshop สำหรับผู้ดูแลระบบ OpenCom CU 2026",
};

export default function AdminWorkshopPage() {
  return (
    <AdminRouteGuard>
      <Suspense fallback={<AdminWorkshopFallback />}>
        <AdminWorkshopPageWithParams />
      </Suspense>
    </AdminRouteGuard>
  );
}
