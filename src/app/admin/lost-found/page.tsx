import type { Metadata } from "next";
import { AdminLostFoundControl } from "@/features/lost-found/components/admin-lost-found-control";

export const metadata: Metadata = {
  title: "Lost & Found Control | Admin | OpenCom 2026",
  description: "ระบบจัดการประกาศของหายและเก็บของได้สำหรับ Staff งาน OpenCom CU 2026",
};

export default function AdminLostFoundPage() {
  return <AdminLostFoundControl />;
}
