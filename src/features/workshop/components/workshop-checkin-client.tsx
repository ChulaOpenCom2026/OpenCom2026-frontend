"use client";

import { Loader2 } from "lucide-react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { UnderwaterAmbience } from "@/components/layout/underwater-ambience";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { TopBar } from "@/features/landing/components/top-bar";
import { QaPixelButton, QaPixelLinkButton } from "@/features/qa/components/pixel-button";
import { ApiError } from "@/lib/api";
import {
  useCheckinWorkshopSession,
  useMyWorkshopTicket,
} from "../hooks/use-workshop";
import { formatTimeRange } from "../utils";
import { WorkshopQrScannerModal } from "./workshop-qr-scanner-modal";

const CHECKIN_TIME_FORMAT = new Intl.DateTimeFormat("th-TH", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
  timeZone: "Asia/Bangkok",
});

function formatCheckedInTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return `${CHECKIN_TIME_FORMAT.format(date)} น.`;
}

type CheckinErrorState =
  | {
      kind: "already-checked-in";
      title: string;
      description: string;
      detail: string | null;
      allowRescan: false;
    }
  | {
      kind: "error";
      title: string;
      description: string;
      detail: string | null;
      allowRescan: boolean;
    };

function resolveCheckinErrorState(error: unknown): CheckinErrorState {
  if (error instanceof ApiError) {
    const lower = error.message.toLowerCase();

    if (error.status === 409 && lower.includes("already checked in")) {
      return {
        kind: "already-checked-in",
        title: "คุณเช็กอินรอบนี้ไปแล้ว",
        description: "ระบบบันทึกการเข้าร่วม Workshop ของคุณเรียบร้อยแล้ว",
        detail: error.message,
        allowRescan: false,
      };
    }

    if (error.status === 409) {
      return {
        kind: "error",
        title: "ไม่สามารถเช็กอินได้",
        description: lower.includes("cancelled")
          ? "รอบ Workshop นี้ถูกยกเลิก"
          : "ไม่สามารถเช็กอินรอบ Workshop นี้ได้ในขณะนี้",
        detail: error.message,
        allowRescan: false,
      };
    }

    if (error.status === 403) {
      return {
        kind: "error",
        title: "QR Code หมดอายุหรือไม่ถูกต้อง",
        description:
          "กรุณาสแกน Check-in QR Code ล่าสุดบนหน้าจอในห้อง Workshop ใหม่อีกครั้ง",
        detail: error.message,
        allowRescan: true,
      };
    }

    if (error.status === 404) {
      return {
        kind: "error",
        title: "ไม่พบสิทธิ์การลงทะเบียน",
        description: lower.includes("not registered")
          ? "คุณยังไม่ได้ลงทะเบียนรอบ Workshop นี้"
          : "ไม่พบรอบ Workshop นี้ หรือคุณไม่ได้ลงทะเบียนในรอบนี้",
        detail: error.message,
        allowRescan: false,
      };
    }

    return {
      kind: "error",
      title: "เช็กอินไม่สำเร็จ",
      description: "ไม่สามารถยืนยันการเข้าห้อง Workshop ได้ กรุณาลองใหม่อีกครั้ง",
      detail: error.message,
      allowRescan: true,
    };
  }

  return {
    kind: "error",
    title: "เช็กอินไม่สำเร็จ",
    description: "ไม่สามารถยืนยันการเข้าห้อง Workshop ได้ กรุณาลองใหม่อีกครั้ง",
    detail: null,
    allowRescan: true,
  };
}

export function WorkshopCheckinFallback() {
  return (
    <main className="relative flex min-h-dvh w-full flex-1 flex-col items-center justify-center overflow-hidden bg-deep-ocean px-6 py-12">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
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
        <p className="text-[16px] font-bold text-deep-ocean">
          กำลังตรวจสอบข้อมูลเช็กอิน...
        </p>
      </div>
    </main>
  );
}

export function WorkshopCheckinClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session")?.trim() ?? "";
  const token = searchParams.get("token")?.trim() ?? "";

  const { data: user, isLoading: isAuthLoading } = useCurrentUser();
  const checkinMutation = useCheckinWorkshopSession();
  const { data: myTickets } = useMyWorkshopTicket(Boolean(user));
  const [scannerOpen, setScannerOpen] = useState(false);

  // Guard against React StrictMode duplicate double-submits for the same (user, session, token)
  const attemptedKeyRef = useRef<string | null>(null);

  const hasValidParams = Boolean(sessionId && token);

  useEffect(() => {
    if (isAuthLoading || !hasValidParams) {
      return;
    }

    const returnPath = `/workshops/check-in?session=${encodeURIComponent(sessionId)}&token=${encodeURIComponent(token)}`;

    if (!user) {
      router.replace(`/auth?tab=login&redirect=${encodeURIComponent(returnPath)}`);
      return;
    }

    const attemptKey = `${user.id}:${sessionId}:${token}`;
    if (attemptedKeyRef.current === attemptKey) {
      return;
    }
    attemptedKeyRef.current = attemptKey;

    checkinMutation.mutate(
      { sessionId, qrToken: token },
      {
        onError: (error) => {
          if (error instanceof ApiError && error.status === 401) {
            router.replace(`/auth?tab=login&redirect=${encodeURIComponent(returnPath)}`);
          }
        },
      },
    );
  }, [isAuthLoading, hasValidParams, user, sessionId, token, router, checkinMutation]);

  const matchedTicket = useMemo(() => {
    if (!myTickets || !sessionId) return null;
    return myTickets.find((ticket) => ticket.session.id === sessionId) ?? null;
  }, [myTickets, sessionId]);

  const isAuthRedirecting =
    !isAuthLoading &&
    hasValidParams &&
    (!user ||
      (checkinMutation.isError &&
        checkinMutation.error instanceof ApiError &&
        checkinMutation.error.status === 401));

  const errorState = useMemo(() => {
    if (!hasValidParams) {
      return {
        kind: "error" as const,
        title: "ลิงก์เช็กอินไม่ถูกต้อง",
        description:
          "ข้อมูลลิงก์เช็กอินไม่ครบถ้วน กรุณาสแกน Check-in QR Code ในห้อง Workshop ใหม่อีกครั้ง",
        detail: null,
        allowRescan: true,
      };
    }
    if (checkinMutation.isError && !isAuthRedirecting) {
      return resolveCheckinErrorState(checkinMutation.error);
    }
    return null;
  }, [hasValidParams, checkinMutation.isError, checkinMutation.error, isAuthRedirecting]);

  const checkedInData = checkinMutation.isSuccess ? checkinMutation.data : null;

  return (
    <main className="relative flex min-h-dvh w-full flex-1 flex-col items-center overflow-clip bg-deep-ocean pb-32 max-lg:-mb-28 lg:pb-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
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
            aria-label="เช็กอิน Workshop"
            className="flex w-full max-w-[354px] animate-[home-card-enter_480ms_cubic-bezier(0.22,1,0.36,1)_80ms_both] flex-col items-center gap-5 bg-white p-6 text-center shadow-[0_4px_0_0_var(--color-lotus-pink),4px_0_0_0_var(--color-lotus-pink),0_-4px_0_0_var(--color-lotus-pink),-4px_0_0_0_var(--color-lotus-pink)] will-change-transform motion-reduce:animate-none"
          >
            {checkedInData ? (
              <>
                <div className="animate-[qa-icon-pop_420ms_cubic-bezier(0.22,1,0.36,1)_60ms_both] motion-reduce:animate-none">
                  <Image
                    src="/images/qa/circle-check-navy.svg"
                    alt=""
                    width={56}
                    height={56}
                    unoptimized
                    className="block shrink-0"
                  />
                </div>
                <div className="space-y-1.5">
                  <h1 className="text-[22px] leading-[1.2] font-bold text-deep-ocean">
                    เช็กอินเข้าห้องสำเร็จ
                  </h1>
                  <p className="text-[14px] leading-[1.6] font-bold text-azure-blue tabular-nums">
                    เวลาเช็กอิน {formatCheckedInTime(checkedInData.joined_at)}
                  </p>
                  {matchedTicket ? (
                    <div className="mt-2 rounded-[6px] bg-dreamy-sky/20 px-3 py-2 text-[13px] leading-[1.5] text-deep-ocean">
                      <p className="font-bold">{matchedTicket.workshop.name}</p>
                      <p className="font-light text-twilight-indigo tabular-nums">
                        {matchedTicket.workshop.location
                          ? `${matchedTicket.workshop.location} · `
                          : ""}
                        รอบ {formatTimeRange(matchedTicket.session.start_at, matchedTicket.session.end_at)} น.
                      </p>
                    </div>
                  ) : null}
                </div>
                <div className="flex w-full flex-col gap-3">
                  <QaPixelLinkButton href="/my-ticket" color="blue" size="md" className="w-full">
                    ดูบัตรของฉัน
                  </QaPixelLinkButton>
                  <QaPixelLinkButton href="/workshops" color="pink" size="md" className="w-full">
                    กลับไปหน้า Workshop
                  </QaPixelLinkButton>
                </div>
              </>
            ) : errorState?.kind === "already-checked-in" ? (
              <>
                <div className="animate-[qa-icon-pop_420ms_cubic-bezier(0.22,1,0.36,1)_60ms_both] motion-reduce:animate-none">
                  <Image
                    src="/images/qa/circle-check-navy.svg"
                    alt=""
                    width={56}
                    height={56}
                    unoptimized
                    className="block shrink-0"
                  />
                </div>
                <div className="space-y-1.5">
                  <h1 className="text-[20px] leading-[1.2] font-bold text-deep-ocean">
                    {errorState.title}
                  </h1>
                  <p className="text-[14px] leading-[1.6] font-light text-twilight-indigo">
                    {errorState.description}
                  </p>
                  {matchedTicket?.joined_at ? (
                    <p className="text-[13px] font-bold text-azure-blue tabular-nums">
                      เวลาเช็กอิน {formatCheckedInTime(matchedTicket.joined_at)}
                    </p>
                  ) : null}
                  {errorState.detail ? (
                    <p className="rounded-[4px] bg-dreamy-sky/20 px-2.5 py-1.5 text-[12px] leading-[1.5] font-medium text-deep-ocean">
                      {errorState.detail}
                    </p>
                  ) : null}
                </div>
                <div className="flex w-full flex-col gap-3">
                  <QaPixelLinkButton href="/my-ticket" color="blue" size="md" className="w-full">
                    ดูบัตรของฉัน
                  </QaPixelLinkButton>
                  <QaPixelLinkButton href="/workshops" color="pink" size="md" className="w-full">
                    กลับไปหน้า Workshop
                  </QaPixelLinkButton>
                </div>
              </>
            ) : errorState ? (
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
                    {errorState.title}
                  </h1>
                  <p className="text-[14px] leading-[1.6] font-light text-twilight-indigo">
                    {errorState.description}
                  </p>
                  {errorState.detail ? (
                    <p
                      role="alert"
                      className="rounded-[4px] border border-lotus-pink/60 bg-blush-dawn px-2.5 py-1.5 text-[12px] leading-[1.5] font-medium text-deep-coral"
                    >
                      {errorState.detail}
                    </p>
                  ) : null}
                </div>
                <div className="flex w-full flex-col gap-3">
                  {errorState.allowRescan ? (
                    <QaPixelButton
                      type="button"
                      color="blue"
                      size="md"
                      className="w-full"
                      onClick={() => setScannerOpen(true)}
                    >
                      สแกน QR ใหม่อีกครั้ง
                    </QaPixelButton>
                  ) : null}
                  <QaPixelLinkButton href="/workshops" color="pink" size="md" className="w-full">
                    กลับไปหน้า Workshop
                  </QaPixelLinkButton>
                </div>
              </>
            ) : (
              <>
                <Loader2 className="size-12 animate-spin text-azure-blue" aria-hidden />
                <div className="space-y-1">
                  <h1 className="text-[20px] leading-[1.2] font-bold text-deep-ocean">
                    {isAuthLoading || isAuthRedirecting
                      ? "กำลังตรวจสอบสิทธิ์เข้าสู่ระบบ..."
                      : "กำลังเช็กอินเข้าห้อง Workshop..."}
                  </h1>
                  <p className="text-[14px] leading-[1.6] font-light text-twilight-indigo">
                    กรุณารอสักครู่ ระบบกำลังบันทึกการเข้าร่วมของคุณ
                  </p>
                </div>
              </>
            )}
          </section>
        </div>
      </div>

      <WorkshopQrScannerModal open={scannerOpen} onOpenChange={setScannerOpen} />
    </main>
  );
}
