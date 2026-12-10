"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { UnderwaterAmbience } from "@/components/layout/underwater-ambience";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { ApiError } from "@/lib/api";
import { AdminQaPixelButton } from "./admin-qa-controls";

function AdminRouteGuardShell({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-dvh w-full flex-1 flex-col items-center overflow-x-clip bg-deep-ocean">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden select-none"
      >
        <Image
          src="/images/admin-qa/admin-qa-bg.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <UnderwaterAmbience />
      </div>
      <div className="relative z-20 flex w-full max-w-[1200px] flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6 lg:pt-[144px] xl:px-0 xl:pt-[160px]">
        {children}
      </div>
    </main>
  );
}

export function AdminRouteGuardFallback() {
  return (
    <AdminRouteGuardShell>
      <div className="flex w-full max-w-[480px] flex-col items-center gap-4 rounded-[16px] border border-dreamy-sky/30 bg-twilight-indigo/25 p-10 text-center backdrop-blur-[2px]">
        <p className="text-[20px] font-bold text-white">
          กำลังตรวจสอบสิทธิ์ผู้ดูแลระบบ...
        </p>
      </div>
    </AdminRouteGuardShell>
  );
}

export function AdminRouteGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const {
    data: currentUser,
    isPending: isAuthPending,
    isError: isAuthError,
    error: authError,
    refetch,
  } = useCurrentUser();

  if (isAuthPending) {
    return <AdminRouteGuardFallback />;
  }

  if (isAuthError) {
    return (
      <AdminRouteGuardShell>
        <div className="flex w-full max-w-[480px] flex-col items-center gap-6 rounded-[16px] border border-lotus-pink/40 bg-twilight-indigo/25 p-10 text-center backdrop-blur-[2px]">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-[36px] font-bold leading-[1.2] text-white">
              Admin Only
            </h1>
            <p className="text-[16px] font-light text-dreamy-sky">
              {authError instanceof ApiError
                ? authError.message
                : "ไม่สามารถตรวจสอบสิทธิ์ผู้ดูแลระบบได้ กรุณาลองใหม่อีกครั้ง"}
            </p>
          </div>
          <AdminQaPixelButton variant="pink-lg" onClick={() => void refetch()}>
            ลองใหม่อีกครั้ง
          </AdminQaPixelButton>
        </div>
      </AdminRouteGuardShell>
    );
  }

  if (!currentUser) {
    const safeRedirect = pathname?.startsWith("/admin") ? pathname : "/admin";
    const loginHref = `/auth?tab=login&redirect=${encodeURIComponent(safeRedirect)}`;

    return (
      <AdminRouteGuardShell>
        <div className="flex w-full max-w-[480px] flex-col items-center gap-6 rounded-[16px] border border-dreamy-sky/30 bg-twilight-indigo/25 p-10 text-center backdrop-blur-[2px]">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-[36px] font-bold leading-[1.2] text-white">
              Admin <span className="text-lotus-pink">Only</span>
            </h1>
            <p className="text-[16px] font-light text-dreamy-sky">
              กรุณาเข้าสู่ระบบด้วยบัญชีผู้ดูแลระบบ (Admin) เพื่อเข้าใช้งานหน้านี้
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href={loginHref}>
              <AdminQaPixelButton variant="pink-lg">
                เข้าสู่ระบบ (Login)
              </AdminQaPixelButton>
            </Link>
            <Link href="/">
              <AdminQaPixelButton variant="blue-lg">
                กลับหน้าหลัก
              </AdminQaPixelButton>
            </Link>
          </div>
        </div>
      </AdminRouteGuardShell>
    );
  }

  if (currentUser.role !== "admin") {
    return (
      <AdminRouteGuardShell>
        <div className="flex w-full max-w-[480px] flex-col items-center gap-6 rounded-[16px] border border-dreamy-sky/30 bg-twilight-indigo/25 p-10 text-center backdrop-blur-[2px]">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-[36px] font-bold leading-[1.2] text-white">
              Admin <span className="text-lotus-pink">Only</span>
            </h1>
            <p className="text-[16px] font-light text-dreamy-sky">
              หน้านี้สำหรับผู้ดูแลระบบ (Admin) เท่านั้น บัญชีปัจจุบันไม่มีสิทธิ์เข้าถึง
            </p>
          </div>
          <Link href="/">
            <AdminQaPixelButton variant="blue-lg">
              กลับหน้าหลัก
            </AdminQaPixelButton>
          </Link>
        </div>
      </AdminRouteGuardShell>
    );
  }

  return <>{children}</>;
}
