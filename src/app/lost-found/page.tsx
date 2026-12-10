import type { Metadata } from "next";
import { IN_DEVELOPMENT_PAGES } from "@/components/page/in-development-page/const";
import { InDevelopmentPage } from "@/components/page/in-development-page/in-development-page";

export const metadata: Metadata = {
  title: "Lost & Found | OpenCom 2026",
  description: "ระบบประกาศของหายและเก็บของได้ภายในงาน OpenCom CU 2026",
};

export default function LostFoundPage() {
  if (IN_DEVELOPMENT_PAGES.lostFound) {
    return <InDevelopmentPage page="lostFound" />;
  }

  // TODO: page for /lost-found
  return null;
}
