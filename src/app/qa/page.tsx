import type { Metadata } from "next";
import { Suspense } from "react";
import {
  QaRegisterCard,
  QaRegisterCardWithParams,
} from "@/features/qa/components/qa-register-card";

export const metadata: Metadata = {
  title: "Q&A Session | OpenCom 2026",
  description: "ถาม-ตอบตัวต่อตัวกับรุ่นพี่วิศวะคอม จุฬาฯ กดเข้าคิว Q&A Session",
};

export default function QaPage() {
  return (
    <main className="flex min-h-dvh w-full flex-col items-center bg-deep-ocean px-6 pt-8 pb-36">
      <Suspense fallback={<QaRegisterCard initialState="not_joined" />}>
        <QaRegisterCardWithParams />
      </Suspense>
    </main>
  );
}
