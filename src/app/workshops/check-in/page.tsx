import type { Metadata } from "next";
import { Suspense } from "react";
import {
  WorkshopCheckinClient,
  WorkshopCheckinFallback,
} from "@/features/workshop/components/workshop-checkin-client";

export const metadata: Metadata = {
  title: "เช็กอิน Workshop | OpenCom 2026",
  description: "ยืนยันการเข้าห้อง Workshop ผ่าน QR Code งาน OpenCom 2026",
};

export default function WorkshopCheckinPage() {
  return (
    <Suspense fallback={<WorkshopCheckinFallback />}>
      <WorkshopCheckinClient />
    </Suspense>
  );
}
