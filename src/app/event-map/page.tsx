import type { Metadata } from "next";
import { IN_DEVELOPMENT_PAGES } from "@/components/page/in-development-page/const";
import { InDevelopmentPage } from "@/components/page/in-development-page/in-development-page";

export const metadata: Metadata = {
  title: "Event Map | OpenCom 2026",
  description: "แผนที่ภายในงานและจุดจัดกิจกรรมของ OpenCom CU 2026",
};

// TODO: page for /event-map
export default function EventMapPage() {
  if (IN_DEVELOPMENT_PAGES.map) {
    return <InDevelopmentPage page="map" />;
  }

  return null;
}
