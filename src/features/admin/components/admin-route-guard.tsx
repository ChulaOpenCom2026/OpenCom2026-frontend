"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { UnderwaterAmbience } from "@/components/layout/underwater-ambience";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";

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
  const router = useRouter();
  const {
    data: currentUser,
    isPending: isAuthPending,
    isError: isAuthError,
  } = useCurrentUser();

  const isAdmin = !isAuthError && currentUser?.role === "admin";
  const shouldRedirectHome = !isAuthPending && !isAdmin;

  useEffect(() => {
    if (shouldRedirectHome) {
      router.replace("/");
    }
  }, [shouldRedirectHome, router]);

  if (isAuthPending || shouldRedirectHome) {
    return <AdminRouteGuardFallback />;
  }

  return <>{children}</>;
}
