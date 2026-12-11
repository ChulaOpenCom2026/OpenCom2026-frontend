import type { Metadata } from "next";
import { Suspense } from "react";
import { IN_DEVELOPMENT_PAGES } from "@/components/page/in-development-page/const";
import { InDevelopmentPage } from "@/components/page/in-development-page/in-development-page";
import {
  WorkshopPageFallback,
  WorkshopPageWithParams,
} from "@/features/workshop/components/workshop-page";

export const metadata: Metadata = {
  title: "Workshop | OpenCom 2026",
  description:
    "กิจกรรมลงมือทำสำหรับน้อง ม.ปลาย ลองเรียนวิศวกรรมคอมจริงผ่านเกมสั้น ๆ ในงาน OpenCom 2026",
};

export default function WorkshopsPage() {
  if (IN_DEVELOPMENT_PAGES.workshop) {
    return <InDevelopmentPage page="workshop" />;
  }

  return (
    <Suspense fallback={<WorkshopPageFallback />}>
      <WorkshopPageWithParams />
    </Suspense>
  );
}
