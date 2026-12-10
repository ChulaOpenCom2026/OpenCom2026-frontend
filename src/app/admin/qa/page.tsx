import type { Metadata } from "next";
import { Suspense } from "react";
import {
  AdminQaControlFallback,
  AdminQaControlPageWithParams,
} from "@/features/admin/components/admin-qa-control-page";
import { AdminRouteGuard } from "@/features/admin/components/admin-route-guard";

export const metadata: Metadata = {
  title: "Q&A Control | Admin | OpenCom 2026",
  description: "หน้าควบคุมคิว Q&A Session และตรวจสอบประวัติคิวสำหรับผู้ดูแลระบบ",
};

export default function AdminQaPage() {
  return (
    <AdminRouteGuard>
      <Suspense fallback={<AdminQaControlFallback />}>
        <AdminQaControlPageWithParams />
      </Suspense>
    </AdminRouteGuard>
  );
}
