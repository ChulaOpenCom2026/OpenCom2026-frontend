import type { Metadata } from "next";
import { WorkshopPage } from "@/features/workshop/components/workshop-page";

export const metadata: Metadata = {
  title: "Workshop | OpenCom 2026",
  description:
    "กิจกรรมลงมือทำสำหรับน้อง ม.ปลาย ลองเรียนวิศวกรรมคอมจริงผ่านเกมสั้น ๆ ในงาน OpenCom 2026",
};

export default function WorkshopsPage() {
  return <WorkshopPage />;
}
