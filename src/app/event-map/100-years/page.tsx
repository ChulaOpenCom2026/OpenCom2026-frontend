import type { Metadata } from "next";
import { EventMapViewer } from "@/features/event-map/components/event-map-viewer";

export const metadata: Metadata = {
  title: "อาคารวิศวฯ 100 ปี | Event Map | OpenCom 2026",
};

export default function BuildingDetailPage() {
  return <EventMapViewer showDetails />;
}
