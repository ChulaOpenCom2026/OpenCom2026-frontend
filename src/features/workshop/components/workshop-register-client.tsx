"use client";

import { Loader2 } from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { UnderwaterAmbience } from "@/components/layout/underwater-ambience";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { TopBar } from "@/features/landing/components/top-bar";
import { QaPixelLinkButton } from "@/features/qa/components/pixel-button";
import { ApiError } from "@/lib/api";
import { useRegisterWorkshopSession } from "../hooks/use-workshop";

function toThaiRegisterError(error: unknown): string {
  if (error instanceof ApiError) {
    const msg = error.message.toLowerCase();
    if (error.status === 403 || msg.includes("qr")) {
      return "QR Code ไม่ถูกต้องหรือหมดอายุแล้ว กรุณาสแกนใหม่ที่โต๊ะลงทะเบียน";
    }
    if (error.status === 404) {
      return "ไม่พบรอบ Workshop นี้ในระบบ";
    }
    if (msg.includes("full")) {
      return "รอบ Workshop นี้เต็มแล้ว กรุณาเลือกรอบหรือห้องอื่น";
    }
    if (msg.includes("already registered")) {
      return "คุณลงทะเบียนรอบ Workshop นี้ไปแล้ว";
    }
    if (msg.includes("overlap")) {
      return "รอบ Workshop นี้มีเวลาซ้อนทับกับรอบที่คุณลงทะเบียนไว้แล้ว กรุณาเลือกรอบเวลาอื่น หรือยกเลิกรอบเดิมก่อน";
    }
    if (msg.includes("already have an active")) {
      return "คุณมีบัตรลงทะเบียน Workshop อยู่แล้ว กรุณายกเลิกบัตรเดิมก่อนลงทะเบียนรอบใหม่";
    }
    if (msg.includes("not opened yet")) {
      return "รอบ Workshop นี้ยังไม่เปิดให้ลงทะเบียน";
    }
    if (msg.includes("closed")) {
      return "เลยเวลาลงทะเบียนของรอบ Workshop นี้แล้ว";
    }
    if (msg.includes("cancelled")) {
      return "รอบ Workshop นี้ถูกยกเลิก";
    }
    return error.message;
  }
  return "ไม่สามารถลงทะเบียน Workshop ได้ กรุณาลองใหม่อีกครั้ง";
}

export function WorkshopRegisterFallback() {
  return (
    <main className="relative flex min-h-dvh w-full flex-1 flex-col items-center justify-center overflow-hidden bg-deep-ocean px-6 py-12">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
        <Image
          src="/images/workshop/workshop-ocean-bg.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <UnderwaterAmbience />
      </div>
      <div className="relative z-20 flex w-full max-w-[354px] animate-[home-card-enter_480ms_cubic-bezier(0.22,1,0.36,1)_both] flex-col items-center gap-4 bg-white p-6 text-center shadow-[0_4px_0_0_var(--color-lotus-pink),4px_0_0_0_var(--color-lotus-pink),0_-4px_0_0_var(--color-lotus-pink),-4px_0_0_0_var(--color-lotus-pink)] will-change-transform motion-reduce:animate-none">
        <Loader2 className="size-10 animate-spin text-azure-blue" aria-hidden />
        <p className="text-[16px] font-bold text-deep-ocean">กำลังตรวจสอบข้อมูลลงทะเบียน...</p>
      </div>
    </main>
  );
}

export function WorkshopRegisterClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session")?.trim() ?? "";
  const token = searchParams.get("token")?.trim() ?? "";

  const { data: user, isLoading: isAuthLoading } = useCurrentUser();
  const registerMutation = useRegisterWorkshopSession();
  const attemptedKeyRef = useRef<string | null>(null);

  const hasValidParams = Boolean(sessionId && token);

  useEffect(() => {
    if (isAuthLoading || !hasValidParams) {
      return;
    }

    if (!user) {
      const returnPath = `/workshops/register?session=${encodeURIComponent(sessionId)}&token=${encodeURIComponent(token)}`;
      router.replace(`/auth?tab=login&redirect=${encodeURIComponent(returnPath)}`);
      return;
    }

    const attemptKey = `${user.id}:${sessionId}:${token}`;
    if (attemptedKeyRef.current === attemptKey) {
      return;
    }
    attemptedKeyRef.current = attemptKey;

    registerMutation.mutate(
      { sessionId, qrToken: token },
      {
        onSuccess: () => {
          router.replace("/workshops?joined=true");
        },
      },
    );
  }, [isAuthLoading, hasValidParams, user, sessionId, token, router, registerMutation]);

  const errorMessage = !hasValidParams
    ? "ลิงก์ลงทะเบียนไม่ครบถ้วน กรุณาสแกน QR ที่โต๊ะลงทะเบียนใหม่อีกครั้ง"
    : registerMutation.isError
      ? toThaiRegisterError(registerMutation.error)
      : null;

  return (
    <main className="relative max-lg:-mb-28 flex min-h-dvh w-full flex-1 flex-col items-center overflow-clip bg-deep-ocean pb-32 lg:pb-16">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden select-none">
        <Image
          src="/images/workshop/workshop-ocean-bg.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <UnderwaterAmbience />
      </div>

      <TopBar user={user} time={user ? "Back" : "Guest"} backHref="/workshops" sticky />

      <div className="relative z-20 flex w-full max-w-[402px] flex-1 flex-col items-center pt-8">
        <div className="flex w-full flex-1 flex-col items-center justify-center px-6 pb-16">
          <section
            aria-label="ลงทะเบียน Workshop"
            className="flex w-full max-w-[354px] animate-[home-card-enter_480ms_cubic-bezier(0.22,1,0.36,1)_80ms_both] flex-col items-center gap-5 bg-white p-6 text-center shadow-[0_4px_0_0_var(--color-lotus-pink),4px_0_0_0_var(--color-lotus-pink),0_-4px_0_0_var(--color-lotus-pink),-4px_0_0_0_var(--color-lotus-pink)] will-change-transform motion-reduce:animate-none"
          >
            {errorMessage ? (
              <>
                <div className="animate-[qa-icon-wobble_440ms_ease-out_50ms_both] motion-reduce:animate-none">
                  <Image
                    src="/images/qa/triangle-alert.svg"
                    alt=""
                    width={56}
                    height={56}
                    unoptimized
                    className="block shrink-0"
                  />
                </div>
                <div className="space-y-1.5">
                  <h1 className="text-[20px] leading-[1.2] font-bold text-deep-ocean">
                    ลงทะเบียนไม่สำเร็จ
                  </h1>
                  <p className="text-[14px] leading-[1.6] font-light text-twilight-indigo">
                    {errorMessage}
                  </p>
                </div>
                <QaPixelLinkButton href="/workshops" color="pink" size="md" className="w-full">
                  กลับไปหน้า Workshop
                </QaPixelLinkButton>
              </>
            ) : (
              <>
                <Loader2 className="size-12 animate-spin text-azure-blue" aria-hidden />
                <div className="space-y-1">
                  <h1 className="text-[20px] leading-[1.2] font-bold text-deep-ocean">
                    {isAuthLoading || !user
                      ? "กำลังตรวจสอบสิทธิ์เข้าสู่ระบบ..."
                      : "กำลังลงทะเบียน Workshop..."}
                  </h1>
                  <p className="text-[14px] leading-[1.6] font-light text-twilight-indigo">
                    กรุณารอสักครู่ ระบบกำลังยืนยันที่นั่งให้คุณ
                  </p>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
