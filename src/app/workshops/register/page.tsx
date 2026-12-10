import type { Metadata } from "next";
import { Suspense } from "react";
import {
  WorkshopRegisterClient,
  WorkshopRegisterFallback,
} from "@/features/workshop/components/workshop-register-client";

export const metadata: Metadata = {
  title: "ลงทะเบียน Workshop | OpenCom 2026",
  description: "ยืนยันการลงทะเบียนรอบ Workshop ผ่าน QR Code งาน OpenCom 2026",
};

export default function WorkshopRegisterPage() {
  return (
    <Suspense fallback={<WorkshopRegisterFallback />}>
      <WorkshopRegisterClient />
    </Suspense>
  );
}
