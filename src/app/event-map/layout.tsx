import type { Metadata } from "next";
import type { ReactNode } from "react";
import { IN_DEVELOPMENT_PAGES } from "@/components/page/in-development-page/const";
import { InDevelopmentPage } from "@/components/page/in-development-page/in-development-page";

export const metadata: Metadata = {
  title: "Event Map | OpenCom 2026",
  description: "แผนที่ภายในงานและจุดจัดกิจกรรมของ OpenCom CU 2026",
};

export default function EventMapLayout({ children }: { children: ReactNode }) {
  return IN_DEVELOPMENT_PAGES.map ? <InDevelopmentPage page="map" /> : children;
}
