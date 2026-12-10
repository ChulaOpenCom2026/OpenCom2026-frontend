import type { Metadata } from "next";
import { Suspense } from "react";
import { LostFoundDetailView } from "@/features/lost-found/components/lost-found-detail-view";
import { LostFoundLoadingScreen } from "@/features/lost-found/components/lost-found-loading";

export const metadata: Metadata = {
  title: "รายละเอียดสิ่งของ | Lost & Found | OpenCom 2026",
  description: "รายละเอียดสิ่งของหายและเก็บของได้ภายในงาน OpenCom CU 2026",
};

async function LostFoundDetailLoader({
  params,
}: {
  params: Promise<{ itemId: string }>;
}) {
  const { itemId } = await params;
  return <LostFoundDetailView itemId={itemId} />;
}

export default function LostFoundDetailPage({
  params,
}: {
  params: Promise<{ itemId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <LostFoundLoadingScreen
          backgroundSrc="/images/lost-found/detail-bg.png"
          label="กำลังโหลดรายละเอียดสิ่งของ..."
        />
      }
    >
      <LostFoundDetailLoader params={params} />
    </Suspense>
  );
}
