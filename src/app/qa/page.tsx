import type { Metadata } from "next";
import Image from "next/image";
import { Suspense } from "react";
import { SponsorsSection } from "@/components/layout/sponsors-section";
import { IN_DEVELOPMENT_PAGES } from "@/components/page/in-development-page/const";
import { InDevelopmentPage } from "@/components/page/in-development-page/in-development-page";
import {
  QaRegisterCard,
  QaRegisterCardWithParams,
} from "@/features/qa/components/qa-register-card";
import { QaTopBar } from "@/features/qa/components/qa-top-bar";

export const metadata: Metadata = {
  title: "Q&A Session | OpenCom 2026",
  description: "ถาม-ตอบตัวต่อตัวกับรุ่นพี่วิศวะคอม จุฬาฯ กดเข้าคิว Q&A Session",
};

export default function QaPage() {
  if (IN_DEVELOPMENT_PAGES.qa) {
    return <InDevelopmentPage page="qa" />;
  }

  return (
    <main className="relative -mb-28 flex min-h-dvh w-full flex-1 flex-col items-center overflow-hidden bg-deep-ocean pb-32">
      {/* Underwater light-rays background (Figma node 537:2271) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Image
          src="/images/qa/qa-ocean-bg.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>

      <div className="relative z-20 flex w-full max-w-[402px] flex-col items-center pt-6">
        <QaTopBar />

        <div className="relative z-20 flex w-full flex-col items-center justify-center p-6">
          <Suspense fallback={<QaRegisterCard initialState="not_joined" />}>
            <QaRegisterCardWithParams />
          </Suspense>
        </div>
      </div>

      <SponsorsSection />
    </main>
  );
}
