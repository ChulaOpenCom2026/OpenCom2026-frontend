"use client";

import axios from "axios";
import { QrCode } from "lucide-react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { useWorkshopCatalog } from "@/features/workshop/hooks/use-workshop";
import type { WorkshopSession } from "@/features/workshop/types";
import { formatTime, formatTimeRange } from "@/features/workshop/utils";
import { cn } from "@/lib/utils";
import type {
  AdminWorkshopCancelReason,
  AdminWorkshopMetric,
  AdminWorkshopRegistrant,
  AdminWorkshopSessionMetric,
  WorkshopSessionCheckinQrToken,
} from "../api/admin-monitor.api";
import {
  useAdminCancelWorkshopRegistration,
  useAdminUpdateWorkshopAttendance,
  useAdminWorkshopMetrics,
  useAdminWorkshopSessionRegistrants,
} from "../hooks/use-admin-monitor";
import {
  AdminCancelWorkshopConfirmModal,
  AdminCancelWorkshopSuccessModal,
} from "./admin-workshop-cancel-modals";
import {
  AdminWorkshopCheckinQrModal,
  type AdminCheckinQrSessionTarget,
} from "./admin-workshop-checkin-qr-modal";

type SessionVisualStatus = "closed" | "full" | "open" | "not-open-yet";

interface SessionTiming {
  registration_open_at?: string;
  registration_close_at?: string;
}

function getShortWorkshopTitle(name: string): string {
  const [shortTitle] = name.split("·");
  return (shortTitle ?? name).trim();
}

function getRoomCode(location: string | null, fallbackName: string): string {
  if (!location) return getShortWorkshopTitle(fallbackName);
  const digits = location.match(/\d{3,4}/)?.[0];
  return digits ?? location.trim();
}

function formatRegisteredTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  const formatted = new Intl.DateTimeFormat("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZone: "Asia/Bangkok",
  }).format(date);
  return `${formatted} น.`;
}

function resolveSessionVisual(
  session: AdminWorkshopSessionMetric,
  timing: SessionTiming | undefined,
  now: number,
  isSelected: boolean,
): { status: SessionVisualStatus; label: string; toneClass: string } {
  const closeAtMs = timing?.registration_close_at
    ? Date.parse(timing.registration_close_at)
    : Date.parse(session.start_at);
  const openAtMs = timing?.registration_open_at
    ? Date.parse(timing.registration_open_at)
    : null;

  if (session.is_cancelled || (now > 0 && !Number.isNaN(closeAtMs) && now >= closeAtMs)) {
    return {
      status: "closed",
      label: session.is_cancelled ? "รอบถูกยกเลิก" : "เลยเวลาลงทะเบียน",
      toneClass: isSelected ? "text-sapphire-blue" : "text-morning-blue",
    };
  }

  if (now > 0 && openAtMs !== null && !Number.isNaN(openAtMs) && now < openAtMs) {
    return {
      status: "not-open-yet",
      label: `รับสมัคร ${formatTime(timing!.registration_open_at!)}`,
      toneClass: isSelected ? "text-sapphire-blue" : "text-morning-blue",
    };
  }

  const remaining = Math.max(0, session.capacity - session.registered_count);
  if (remaining === 0) {
    return {
      status: "full",
      label: "ไม่มีที่ว่าง",
      toneClass: isSelected ? "text-deep-coral" : "text-lotus-pink",
    };
  }

  return {
    status: "open",
    label: `เหลือ ${remaining} ที่นั่ง`,
    toneClass: isSelected ? "text-twilight-indigo" : "text-moonlit-lavender",
  };
}

function extractCancelErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const serverMessage =
      typeof error.response?.data?.message === "string"
        ? error.response.data.message
        : null;
    if (status === 409) {
      return "ไม่สามารถยกเลิกสิทธิ์ได้ เนื่องจากผู้เข้าร่วมเช็กอินเข้าห้องแล้ว";
    }
    if (status === 404) {
      return "ไม่พบข้อมูลการลงทะเบียน หรือ Backend ยังไม่รองรับสิทธิ์ Admin ยกเลิกแทนผู้เข้าร่วม";
    }
    if (serverMessage) {
      return serverMessage;
    }
  }
  return "เกิดข้อผิดพลาดในการยกเลิกสิทธิ์ กรุณาลองใหม่อีกครั้ง";
}

function createMockWorkshops(): {
  workshops: AdminWorkshopMetric[];
  sessionTimings: Map<string, SessionTiming>;
  registrantsBySession: Record<string, AdminWorkshopRegistrant[]>;
} {
  const workshops: AdminWorkshopMetric[] = [
    {
      id: "mock-ws-501",
      name: "Cyber Security",
      location: "501",
      total_registered: 75,
      total_joined: 28,
      sessions: [
        {
          id: "mock-s-501-1",
          start_at: "2026-12-11T10:00:00+07:00",
          end_at: "2026-12-11T10:45:00+07:00",
          capacity: 30,
          is_cancelled: false,
          registered_count: 28,
          joined_count: 28,
        },
        {
          id: "mock-s-501-2",
          start_at: "2026-12-11T11:00:00+07:00",
          end_at: "2026-12-11T11:45:00+07:00",
          capacity: 30,
          is_cancelled: false,
          registered_count: 30,
          joined_count: 0,
        },
        {
          id: "mock-s-501-3",
          start_at: "2026-12-11T13:00:00+07:00",
          end_at: "2026-12-11T13:45:00+07:00",
          capacity: 30,
          is_cancelled: false,
          registered_count: 17,
          joined_count: 0,
        },
        {
          id: "mock-s-501-4",
          start_at: "2026-12-11T14:00:00+07:00",
          end_at: "2026-12-11T14:45:00+07:00",
          capacity: 30,
          is_cancelled: false,
          registered_count: 0,
          joined_count: 0,
        },
      ],
    },
    {
      id: "mock-ws-502",
      name: "Web Development",
      location: "502",
      total_registered: 42,
      total_joined: 20,
      sessions: [
        {
          id: "mock-s-502-1",
          start_at: "2026-12-11T10:00:00+07:00",
          end_at: "2026-12-11T10:45:00+07:00",
          capacity: 30,
          is_cancelled: false,
          registered_count: 22,
          joined_count: 20,
        },
        {
          id: "mock-s-502-2",
          start_at: "2026-12-11T11:00:00+07:00",
          end_at: "2026-12-11T11:45:00+07:00",
          capacity: 30,
          is_cancelled: false,
          registered_count: 20,
          joined_count: 0,
        },
      ],
    },
    {
      id: "mock-ws-503",
      name: "AI & Machine Learning",
      location: "503",
      total_registered: 30,
      total_joined: 18,
      sessions: [
        {
          id: "mock-s-503-1",
          start_at: "2026-12-11T10:00:00+07:00",
          end_at: "2026-12-11T10:45:00+07:00",
          capacity: 30,
          is_cancelled: false,
          registered_count: 30,
          joined_count: 18,
        },
      ],
    },
    {
      id: "mock-ws-504",
      name: "Hardware & IoT",
      location: "504",
      total_registered: 15,
      total_joined: 0,
      sessions: [
        {
          id: "mock-s-504-1",
          start_at: "2026-12-11T13:00:00+07:00",
          end_at: "2026-12-11T13:45:00+07:00",
          capacity: 30,
          is_cancelled: false,
          registered_count: 15,
          joined_count: 0,
        },
      ],
    },
  ];

  const sessionTimings = new Map<string, SessionTiming>([
    [
      "mock-s-501-1",
      {
        registration_open_at: "2026-12-11T09:00:00+07:00",
        registration_close_at: "2026-12-11T10:00:00+07:00",
      },
    ],
    [
      "mock-s-501-2",
      {
        registration_open_at: "2026-12-11T10:00:00+07:00",
        registration_close_at: "2099-12-11T11:00:00+07:00",
      },
    ],
    [
      "mock-s-501-3",
      {
        registration_open_at: "2026-12-11T10:00:00+07:00",
        registration_close_at: "2099-12-11T13:00:00+07:00",
      },
    ],
    [
      "mock-s-501-4",
      {
        registration_open_at: "2099-12-11T13:00:00+07:00",
        registration_close_at: "2099-12-11T14:00:00+07:00",
      },
    ],
  ]);

  const mockNames: Array<[string, string, string]> = [
    ["โอเพน", "คอม", "2026-12-11T10:00:57+07:00"],
    ["สมชาย", "ใจดี", "2026-12-11T10:03:45+07:00"],
    ["ช่วยด้วย", "ฉันเหนื่อย", "2026-12-11T10:07:23+07:00"],
    ["อุอิอ้า", "อุอิ้อ๋า", "2026-12-11T10:09:12+07:00"],
    ["ชื่ออะไร", "ดีนะ", "2026-12-11T10:11:56+07:00"],
    ["กลางวัน", "กินไรดี", "2026-12-11T10:15:34+07:00"],
    ["อยากนอน", "เล่นเกม", "2026-12-11T10:21:47+07:00"],
  ];

  const baseRegistrants: AdminWorkshopRegistrant[] = mockNames.map(
    ([firstName, lastName, registeredAt], idx) => ({
      registration_id: `mock-reg-${idx + 1}`,
      registered_at: registeredAt,
      joined_at: null,
      user: {
        id: `mock-user-${idx + 1}`,
        username: `user${idx + 1}`,
        title: "นาย",
        first_name: firstName,
        last_name: lastName,
        nickname: firstName,
        phone: "0812345678",
        email: `user${idx + 1}@example.com`,
        school: "โรงเรียนเตรียมอุดมศึกษา",
        education_level: "ม.6",
        region: "กรุงเทพฯ",
      },
    }),
  );

  return {
    workshops,
    sessionTimings,
    registrantsBySession: {
      "mock-s-501-1": baseRegistrants,
      "mock-s-501-2": baseRegistrants.slice(0, 5),
      "mock-s-501-3": baseRegistrants.slice(0, 3),
      "mock-s-501-4": [],
      "mock-s-502-1": baseRegistrants.slice(0, 4),
      "mock-s-502-2": baseRegistrants.slice(2, 6),
      "mock-s-503-1": baseRegistrants.slice(1, 5),
      "mock-s-504-1": baseRegistrants.slice(0, 2),
    },
  };
}

export function AdminWorkshopFallback() {
  return (
    <main className="relative flex min-h-dvh w-full flex-1 flex-col items-center overflow-x-hidden bg-deep-ocean px-4 pt-8 pb-28 sm:px-6 lg:px-10 lg:pt-[136px] lg:pb-16 xl:pt-[152px]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0">
        <Image
          src="/images/admin/admin-dashboard-bg.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>
      <div className="relative z-10 flex w-full max-w-[1200px] flex-col gap-8">
        <div className="h-[68px] w-[360px] max-w-full animate-pulse rounded-[8px] bg-twilight-indigo/40" />
        <div className="flex flex-col gap-6 lg:flex-row">
          <div className="flex w-full shrink-0 flex-col gap-6 lg:w-[340px] xl:w-[420px] 2xl:w-[486px]">
            <div className="h-[60px] w-full animate-pulse rounded-[4px] bg-twilight-indigo/40" />
            <div className="h-[84px] w-full animate-pulse rounded-[8px] bg-twilight-indigo/40" />
            <div className="h-[84px] w-full animate-pulse rounded-[8px] bg-twilight-indigo/40" />
          </div>
          <div className="h-[420px] flex-1 animate-pulse rounded-[8px] bg-twilight-indigo/40" />
        </div>
      </div>
    </main>
  );
}

interface AdminWorkshopViewProps {
  workshops: AdminWorkshopMetric[];
  sessionTimings: Map<string, SessionTiming>;
  selectedWorkshopId: string | null;
  onSelectWorkshop: (workshopId: string) => void;
  selectedSessionId: string | null;
  onSelectSession: (sessionId: string) => void;
  registrants: AdminWorkshopRegistrant[];
  now: number;
  isWorkshopsLoading?: boolean;
  isRegistrantsLoading?: boolean;
  isRegistrantsError?: boolean;
  onRetryRegistrants?: () => void;
  onRequestCancel: (registrant: AdminWorkshopRegistrant) => void;
  onToggleAttendance: (registrant: AdminWorkshopRegistrant, joined: boolean) => void;
  onOpenCheckinQr: (target: AdminCheckinQrSessionTarget) => void;
  updatingAttendanceId?: string | null;
  attendanceError?: string | null;
}

function AdminWorkshopView({
  workshops,
  sessionTimings,
  selectedWorkshopId,
  onSelectWorkshop,
  selectedSessionId,
  onSelectSession,
  registrants,
  now,
  isWorkshopsLoading = false,
  isRegistrantsLoading = false,
  isRegistrantsError = false,
  onRetryRegistrants,
  onRequestCancel,
  onToggleAttendance,
  onOpenCheckinQr,
  updatingAttendanceId = null,
  attendanceError = null,
}: AdminWorkshopViewProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const activeWorkshop = useMemo(
    () => workshops.find((w) => w.id === selectedWorkshopId) ?? workshops[0] ?? null,
    [workshops, selectedWorkshopId],
  );

  const activeSession = useMemo(() => {
    if (!activeWorkshop) return null;
    return (
      activeWorkshop.sessions.find((s) => s.id === selectedSessionId) ??
      activeWorkshop.sessions[0] ??
      null
    );
  }, [activeWorkshop, selectedSessionId]);

  const filteredRegistrants = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return registrants;
    return registrants.filter((item) => {
      const fullName = `${item.user.first_name} ${item.user.last_name}`.toLowerCase();
      const nickname = (item.user.nickname ?? "").toLowerCase();
      const username = (item.user.username ?? "").toLowerCase();
      return (
        fullName.includes(query) ||
        nickname.includes(query) ||
        username.includes(query)
      );
    });
  }, [registrants, searchQuery]);

  const activeRoomCode = activeWorkshop
    ? getRoomCode(activeWorkshop.location, activeWorkshop.name)
    : "";
  const activeShortTitle = activeWorkshop
    ? getShortWorkshopTitle(activeWorkshop.name)
    : "";

  return (
    <main className="relative flex min-h-dvh w-full flex-1 flex-col items-center overflow-x-hidden bg-deep-ocean px-4 pt-8 pb-28 sm:px-6 lg:px-10 lg:pt-[136px] lg:pb-16 xl:pt-[152px]">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0">
        <Image
          src="/images/admin/admin-dashboard-bg.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
      </div>

      <div className="relative z-10 flex w-full max-w-[1200px] flex-col gap-8">
        <header className="flex w-full items-center justify-between lg:h-[86px]">
          <h1 className="font-display text-[36px] leading-[1.2] font-bold tracking-[1.44px] text-white sm:text-[52px] sm:tracking-[2.08px] lg:text-[64px] lg:tracking-[2.56px]">
            ยกเลิกสิทธิ์ Workshop
          </h1>
        </header>

        <section
          aria-label="รายการรอบ Workshop และผู้ลงทะเบียน"
          className="flex w-full flex-col items-start gap-8 lg:flex-row lg:gap-6"
        >
          {/* Left Column: Room Tabs + Session Cards */}
          <div className="flex w-full shrink-0 flex-col gap-8 lg:w-[340px] xl:w-[420px] 2xl:w-[486px]">
            {/* Category Tabs (501, 502, 503, 504) */}
            <div
              role="tablist"
              aria-label="เลือกห้อง Workshop"
              className={cn(
                "grid h-[60px] w-full items-center gap-3 bg-deep-ocean p-2 sm:gap-4",
                "shadow-[0_4px_0_0_var(--color-sapphire-blue),0_-4px_0_0_var(--color-sapphire-blue),4px_0_0_0_var(--color-sapphire-blue),-4px_0_0_0_var(--color-sapphire-blue)]",
                workshops.length === 4 ? "grid-cols-4" : "auto-cols-fr grid-flow-col",
              )}
            >
              {isWorkshopsLoading && workshops.length === 0 ? (
                <div className="col-span-4 h-[44px] animate-pulse rounded-[2px] bg-twilight-indigo/40" />
              ) : workshops.length === 0 ? (
                <p className="col-span-4 text-center text-[14px] font-bold text-dreamy-sky">
                  ยังไม่มีข้อมูลห้อง Workshop
                </p>
              ) : (
                workshops.map((workshop) => {
                  const isSelected = activeWorkshop?.id === workshop.id;
                  const roomLabel = getRoomCode(workshop.location, workshop.name);
                  return (
                    <button
                      key={workshop.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => onSelectWorkshop(workshop.id)}
                      className={cn(
                        "flex h-[44px] cursor-pointer items-center justify-center px-2 text-[18px] leading-[1.2] font-bold tracking-[0.1px] transition-[background-color,color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lotus-pink sm:text-[20px]",
                        isSelected
                          ? "bg-lotus-pink text-deep-ocean shadow-[0_4px_0_0_var(--color-deep-coral),0_-4px_0_0_var(--color-deep-coral),4px_0_0_0_var(--color-deep-coral),-4px_0_0_0_var(--color-deep-coral),inset_0_-4px_0_0_var(--color-sea-anemone),inset_-4px_0_0_0_var(--color-sea-anemone)]"
                          : "text-white hover:bg-twilight-indigo/40",
                      )}
                    >
                      <span className="truncate">{roomLabel}</span>
                    </button>
                  );
                })
              )}
            </div>

            {/* Session Cards */}
            <div className="flex w-full flex-col gap-6">
              {isWorkshopsLoading && workshops.length === 0 ? (
                <>
                  <div className="h-[84px] w-full animate-pulse rounded-[8px] bg-twilight-indigo/40" />
                  <div className="h-[84px] w-full animate-pulse rounded-[8px] bg-twilight-indigo/40" />
                  <div className="h-[84px] w-full animate-pulse rounded-[8px] bg-twilight-indigo/40" />
                </>
              ) : !activeWorkshop || activeWorkshop.sessions.length === 0 ? (
                <div className="flex min-h-[84px] w-full items-center justify-center rounded-[8px] border border-dreamy-sky/40 bg-deep-midnight/80 px-4 py-6 text-center text-[15px] font-bold text-dreamy-sky">
                  ยังไม่มีรอบกิจกรรมสำหรับห้องนี้
                </div>
              ) : (
                activeWorkshop.sessions.map((session) => {
                  const isSelected = activeSession?.id === session.id;
                  const visual = resolveSessionVisual(
                    session,
                    sessionTimings.get(session.id),
                    now,
                    isSelected,
                  );
                  return (
                    <div
                      key={session.id}
                      className={cn(
                        "flex min-h-[84px] w-full flex-col justify-center gap-2 rounded-[8px] border px-4 py-2.5 transition-[background-color,border-color,transform] duration-150",
                        isSelected
                          ? "border-lotus-pink bg-blush-dawn"
                          : "border-dreamy-sky bg-deep-midnight hover:bg-twilight-indigo/70",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => onSelectSession(session.id)}
                        className="flex w-full cursor-pointer flex-col items-start gap-1.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lotus-pink"
                      >
                        <p
                          className={cn(
                            "flex flex-wrap items-center gap-x-2 text-[20px] leading-[1.2] font-bold tracking-[0.24px] sm:text-[24px] lg:text-[20px] xl:text-[22px] 2xl:text-[24px]",
                            isSelected ? "text-deep-ocean" : "text-white",
                          )}
                        >
                          <span>{activeRoomCode}</span>
                          <span>{activeShortTitle}</span>
                          <span className="tabular-nums">
                            รอบ {formatTimeRange(session.start_at, session.end_at)}
                          </span>
                        </p>
                      </button>

                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => onSelectSession(session.id)}
                          className={cn(
                            "flex flex-1 cursor-pointer items-center gap-3 text-left font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lotus-pink",
                            visual.toneClass,
                          )}
                        >
                          <p className="flex items-baseline tabular-nums">
                            <span className="text-[24px] leading-[1.2] tracking-[0.24px]">
                              {session.registered_count}
                            </span>
                            <span className="text-[16px] leading-[1.6]">
                              /{session.capacity}
                            </span>
                          </p>
                          <p className="text-[16px] leading-[1.6]">{visual.label}</p>
                        </button>

                        <button
                          type="button"
                          disabled={session.is_cancelled}
                          aria-label={`แสดง Check-in QR รอบ ${formatTimeRange(session.start_at, session.end_at)}`}
                          onClick={() =>
                            onOpenCheckinQr({
                              sessionId: session.id,
                              roomCode: activeRoomCode,
                              workshopTitle: activeShortTitle,
                              startAt: session.start_at,
                              endAt: session.end_at,
                            })
                          }
                          className={cn(
                            "inline-flex h-[34px] shrink-0 cursor-pointer items-center justify-center gap-1.5 px-3 text-[13px] font-bold whitespace-nowrap transition-[transform,filter] duration-150 active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lotus-pink disabled:cursor-not-allowed disabled:opacity-50",
                            isSelected
                              ? "bg-azure-blue text-white shadow-[0_3px_0_0_var(--color-deep-ocean),0_-3px_0_0_var(--color-deep-ocean),3px_0_0_0_var(--color-deep-ocean),-3px_0_0_0_var(--color-deep-ocean),inset_-3px_0_0_0_var(--color-twilight-indigo),inset_0_-3px_0_0_var(--color-twilight-indigo)] hover:brightness-110"
                              : "bg-lotus-pink text-deep-ocean shadow-[0_3px_0_0_var(--color-deep-ocean),0_-3px_0_0_var(--color-deep-ocean),3px_0_0_0_var(--color-deep-ocean),-3px_0_0_0_var(--color-deep-ocean),inset_-3px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-3px_0_0_var(--color-lotus-pink-shadow)] hover:brightness-105",
                          )}
                        >
                          <QrCode className="size-4 shrink-0" aria-hidden />
                          <span>Check-in QR</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Registrant Header + Search + Table */}
          <div className="flex w-full min-w-0 flex-1 flex-col gap-6">
            <div className="flex w-full flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-1">
                <p className="text-[16px] leading-[1.6] font-bold text-white">
                  {activeWorkshop && activeSession
                    ? `ผู้ลงทะเบียน ${activeShortTitle} รอบ ${formatTime(activeSession.start_at)}`
                    : "ผู้ลงทะเบียน"}
                </p>
                <p className="text-[14px] leading-[1.6] font-light text-dreamy-sky tabular-nums">
                  {filteredRegistrants.length} รายการ
                </p>
              </div>

              <label className="flex h-[56px] w-full shrink-0 items-center justify-between gap-2 bg-deep-ocean px-4 py-3 shadow-[0_4px_0_0_var(--color-dreamy-sky),0_-4px_0_0_var(--color-dreamy-sky),4px_0_0_0_var(--color-dreamy-sky),-4px_0_0_0_var(--color-dreamy-sky)] sm:w-[240px] xl:w-[282px]">
                <span className="flex min-w-0 flex-1 items-center gap-2 text-[16px] leading-[1.6] font-light">
                  <span aria-hidden="true" className="shrink-0 text-lotus-pink">
                    &gt;_
                  </span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="ค้นหาชื่อ"
                    aria-label="ค้นหาชื่อผู้ลงทะเบียน"
                    className="w-full min-w-0 bg-transparent text-white placeholder:text-dreamy-sky/50 focus:outline-none"
                  />
                </span>
                <Image
                  src="/images/admin/search-icon.svg"
                  alt=""
                  width={24}
                  height={24}
                  unoptimized
                  className="block size-6 shrink-0"
                />
              </label>
            </div>

            {attendanceError ? (
              <p
                role="alert"
                className="w-full rounded-[6px] border border-lotus-pink bg-blush-dawn px-4 py-2 text-[14px] leading-[1.5] font-bold text-deep-coral"
              >
                {attendanceError}
              </p>
            ) : null}

            <div className="w-full overflow-hidden rounded-[8px]">
              {/* Table Header */}
              <div className="flex h-[40px] items-center justify-between gap-2 bg-deep-ocean px-3 md:grid md:grid-cols-[minmax(0,1fr)_112px_276px] md:gap-3 lg:grid-cols-[minmax(0,1fr)_104px_260px] xl:grid-cols-[minmax(0,1fr)_116px_288px]">
                <p className="text-[14px] leading-[1.6] font-bold text-moonlit-lavender">
                  ชื่อ-นามสกุล
                </p>
                <p className="text-[13px] leading-[1.6] font-bold whitespace-nowrap text-moonlit-lavender xl:text-[14px]">
                  เวลาลงทะเบียน
                </p>
                <p className="hidden text-center text-[14px] leading-[1.6] font-bold text-moonlit-lavender md:block">
                  จัดการ
                </p>
              </div>

              {/* Table Body */}
              {isRegistrantsLoading ? (
                <div className="flex flex-col">
                  {[1, 2, 3, 4].map((row) => (
                    <div
                      key={row}
                      className="flex h-[60px] items-center border-b border-morning-blue bg-sapphire-blue px-3 last:border-b-0"
                    >
                      <div className="h-5 w-full animate-pulse rounded bg-deep-ocean/35" />
                    </div>
                  ))}
                </div>
              ) : isRegistrantsError ? (
                <div className="flex flex-col items-center justify-center gap-3 bg-sapphire-blue px-4 py-10 text-center">
                  <p className="text-[15px] font-bold text-white">
                    ไม่สามารถโหลดรายชื่อผู้ลงทะเบียนได้
                  </p>
                  {onRetryRegistrants ? (
                    <button
                      type="button"
                      onClick={onRetryRegistrants}
                      className="cursor-pointer bg-lotus-pink px-4 py-2 text-[14px] font-bold text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean)] transition hover:brightness-105"
                    >
                      ลองใหม่
                    </button>
                  ) : null}
                </div>
              ) : filteredRegistrants.length === 0 ? (
                <div className="flex min-h-[160px] items-center justify-center bg-sapphire-blue px-4 py-8 text-center text-[15px] font-bold text-dreamy-sky">
                  {searchQuery.trim()
                    ? "ไม่พบผู้ลงทะเบียนที่ตรงกับคำค้นหา"
                    : "ยังไม่มีผู้ลงทะเบียนในรอบนี้"}
                </div>
              ) : (
                <div className="flex flex-col">
                  {filteredRegistrants.map((registrant) => {
                    const fullName = `${registrant.user.first_name} ${registrant.user.last_name}`.trim();
                    const isJoined = registrant.joined_at !== null;
                    const isUpdatingThis = updatingAttendanceId === registrant.registration_id;
                    return (
                      <div
                        key={registrant.registration_id}
                        className="flex flex-col gap-3 border-b border-morning-blue bg-sapphire-blue px-3 py-3.5 last:border-b-0 md:grid md:min-h-[60px] md:grid-cols-[minmax(0,1fr)_112px_276px] md:items-center md:gap-3 md:py-2.5 lg:grid-cols-[minmax(0,1fr)_104px_260px] xl:grid-cols-[minmax(0,1fr)_116px_288px]"
                      >
                        <div className="flex items-start justify-between gap-3 md:contents">
                          <p
                            className="min-w-0 flex-1 break-words text-[15px] leading-[1.5] font-bold text-white md:truncate md:leading-[1.6] xl:text-[16px]"
                            title={fullName || registrant.user.username}
                          >
                            {fullName || registrant.user.username}
                          </p>
                          <p className="shrink-0 pt-0.5 text-[13px] leading-[1.5] font-light whitespace-nowrap text-dreamy-sky tabular-nums md:pt-0 md:text-[14px] md:leading-[1.6] md:text-white lg:text-[13px] xl:text-[15px]">
                            {formatRegisteredTime(registrant.registered_at)}
                          </p>
                        </div>

                        <div
                          className={cn(
                            "grid gap-3 px-1 pb-1 md:flex md:items-center md:justify-end md:gap-3 md:px-1 md:pb-0",
                            isJoined ? "grid-cols-1 min-[360px]:grid-cols-2" : "grid-cols-2",
                          )}
                        >
                          {isJoined ? (
                            <>
                              <span className="inline-flex h-[40px] w-full items-center justify-center rounded-[4px] border border-dreamy-sky/60 bg-deep-ocean/70 px-2 text-[12px] font-bold whitespace-nowrap text-dreamy-sky tabular-nums md:flex-1 md:text-[13px] lg:text-[12px] xl:px-2.5 xl:text-[13px]">
                                เข้าห้องแล้ว {formatTime(registrant.joined_at!)}
                              </span>
                              <button
                                type="button"
                                disabled={isUpdatingThis}
                                onClick={() => onToggleAttendance(registrant, false)}
                                className="flex h-[40px] w-full shrink-0 cursor-pointer items-center justify-center bg-white px-2.5 py-2 text-[12px] leading-[1.6] font-bold whitespace-nowrap text-deep-ocean shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-dreamy-sky),inset_0_-4px_0_0_var(--color-dreamy-sky)] transition-[transform,filter] duration-150 hover:brightness-95 active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60 md:w-auto md:px-3 md:text-[13px] lg:px-2.5 lg:text-[12px] xl:px-3 xl:text-[13px]"
                              >
                                {isUpdatingThis ? "กำลังแก้..." : "ยกเลิกเช็กอิน"}
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                disabled={isUpdatingThis}
                                onClick={() => onToggleAttendance(registrant, true)}
                                className="flex h-[40px] w-full cursor-pointer items-center justify-center bg-azure-blue px-2 py-2 text-[13px] leading-[1.6] font-bold whitespace-nowrap text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-twilight-indigo),inset_0_-4px_0_0_var(--color-twilight-indigo)] transition-[transform,filter] duration-150 hover:brightness-110 active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60 md:flex-1 md:px-3 md:text-[14px] lg:px-2 lg:text-[13px] xl:px-3 xl:text-[14px]"
                              >
                                {isUpdatingThis ? "กำลังยืนยัน..." : "ยืนยันเข้าห้อง"}
                              </button>
                              <button
                                type="button"
                                disabled={isUpdatingThis}
                                onClick={() => onRequestCancel(registrant)}
                                className="flex h-[40px] w-full cursor-pointer items-center justify-center bg-lotus-pink px-2 py-2 text-[13px] leading-[1.6] font-bold whitespace-nowrap text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-sea-anemone),inset_0_-4px_0_0_var(--color-sea-anemone)] transition-[transform,filter] duration-150 hover:brightness-105 active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-60 md:flex-1 md:px-3 md:text-[14px] lg:px-2 lg:text-[13px] xl:px-3 xl:text-[14px]"
                              >
                                ยกเลิกสิทธิ์
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function MockAdminWorkshopPage() {
  const initialMock = useMemo(() => createMockWorkshops(), []);
  const [workshops, setWorkshops] = useState<AdminWorkshopMetric[]>(initialMock.workshops);
  const [registrantsBySession, setRegistrantsBySession] = useState<
    Record<string, AdminWorkshopRegistrant[]>
  >(initialMock.registrantsBySession);
  const [selectedWorkshopId, setSelectedWorkshopId] = useState<string>(
    initialMock.workshops[0]?.id ?? "",
  );
  const [selectedSessionId, setSelectedSessionId] = useState<string>(
    initialMock.workshops[0]?.sessions[0]?.id ?? "",
  );
  const [pendingCancel, setPendingCancel] = useState<AdminWorkshopRegistrant | null>(null);
  const [cancelReason, setCancelReason] = useState<AdminWorkshopCancelReason>("สละสิทธิ์");
  const [successOpen, setSuccessOpen] = useState(false);
  const [checkinQrTarget, setCheckinQrTarget] = useState<AdminCheckinQrSessionTarget | null>(null);
  const [now, setNow] = useState(0);

  const fetchMockCheckinQrToken = useCallback(
    async (sessionId: string): Promise<WorkshopSessionCheckinQrToken> => {
      const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000";
      const token = `mock-${Date.now().toString(36)}`;
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
      return {
        session_id: sessionId,
        qr_token: token,
        checkin_url: `${origin}/workshops/check-in?session=${encodeURIComponent(sessionId)}&token=${encodeURIComponent(token)}`,
        expires_at: expiresAt,
      };
    },
    [],
  );

  useEffect(() => {
    const syncId = window.setTimeout(() => setNow(Date.now()), 0);
    return () => window.clearTimeout(syncId);
  }, []);

  const handleSelectWorkshop = (workshopId: string) => {
    setSelectedWorkshopId(workshopId);
    const nextWorkshop = workshops.find((w) => w.id === workshopId);
    setSelectedSessionId(nextWorkshop?.sessions[0]?.id ?? "");
  };

  const handleConfirmCancel = () => {
    if (!pendingCancel) return;
    const regId = pendingCancel.registration_id;
    setRegistrantsBySession((prev) => ({
      ...prev,
      [selectedSessionId]: (prev[selectedSessionId] ?? []).filter(
        (r) => r.registration_id !== regId,
      ),
    }));
    setWorkshops((prev) =>
      prev.map((w) => ({
        ...w,
        sessions: w.sessions.map((s) =>
          s.id === selectedSessionId
            ? { ...s, registered_count: Math.max(0, s.registered_count - 1) }
            : s,
        ),
      })),
    );
    setPendingCancel(null);
    setSuccessOpen(true);
  };

  return (
    <>
      <AdminWorkshopView
        workshops={workshops}
        sessionTimings={initialMock.sessionTimings}
        selectedWorkshopId={selectedWorkshopId}
        onSelectWorkshop={handleSelectWorkshop}
        selectedSessionId={selectedSessionId}
        onSelectSession={setSelectedSessionId}
        registrants={registrantsBySession[selectedSessionId] ?? []}
        now={now}
        onRequestCancel={(registrant) => {
          setCancelReason("สละสิทธิ์");
          setPendingCancel(registrant);
        }}
        onToggleAttendance={(registrant, joined) => {
          const timestamp = joined ? new Date().toISOString() : null;
          setRegistrantsBySession((prev) => ({
            ...prev,
            [selectedSessionId]: (prev[selectedSessionId] ?? []).map((item) =>
              item.registration_id === registrant.registration_id
                ? { ...item, joined_at: timestamp }
                : item,
            ),
          }));
        }}
        onOpenCheckinQr={setCheckinQrTarget}
      />

      <AdminWorkshopCheckinQrModal
        session={checkinQrTarget}
        onClose={() => setCheckinQrTarget(null)}
        fetchToken={fetchMockCheckinQrToken}
      />

      <AdminCancelWorkshopConfirmModal
        open={pendingCancel !== null}
        registrantName={
          pendingCancel
            ? `${pendingCancel.user.first_name} ${pendingCancel.user.last_name}`.trim()
            : ""
        }
        selectedReason={cancelReason}
        onSelectReason={setCancelReason}
        onConfirm={handleConfirmCancel}
        onClose={() => setPendingCancel(null)}
      />

      <AdminCancelWorkshopSuccessModal
        open={successOpen}
        onClose={() => setSuccessOpen(false)}
      />
    </>
  );
}

export function AdminWorkshopPage() {
  const { data: user } = useCurrentUser();
  const isAdmin = user?.role === "admin";

  const workshopMetricsQuery = useAdminWorkshopMetrics(isAdmin);
  const catalogQuery = useWorkshopCatalog(isAdmin);
  const cancelMutation = useAdminCancelWorkshopRegistration();
  const attendanceMutation = useAdminUpdateWorkshopAttendance();

  const [selectedWorkshopId, setSelectedWorkshopId] = useState<string | null>(null);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [pendingCancel, setPendingCancel] = useState<AdminWorkshopRegistrant | null>(null);
  const [cancelReason, setCancelReason] = useState<AdminWorkshopCancelReason>("สละสิทธิ์");
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [attendanceError, setAttendanceError] = useState<string | null>(null);
  const [updatingAttendanceId, setUpdatingAttendanceId] = useState<string | null>(null);
  const [successOpen, setSuccessOpen] = useState(false);
  const [checkinQrTarget, setCheckinQrTarget] = useState<AdminCheckinQrSessionTarget | null>(null);
  const [now, setNow] = useState(0);

  useEffect(() => {
    const syncId = window.setTimeout(() => setNow(Date.now()), 0);
    const intervalId = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => {
      window.clearTimeout(syncId);
      window.clearInterval(intervalId);
    };
  }, []);

  const sortedWorkshops = useMemo(() => {
    const raw = workshopMetricsQuery.data?.workshops ?? [];
    return [...raw].sort((a, b) =>
      getRoomCode(a.location, a.name).localeCompare(
        getRoomCode(b.location, b.name),
        "th",
        { numeric: true },
      ),
    );
  }, [workshopMetricsQuery.data?.workshops]);

  const sessionTimings = useMemo(() => {
    const map = new Map<string, SessionTiming>();
    for (const session of (catalogQuery.data?.sessions ?? []) as WorkshopSession[]) {
      map.set(session.id, {
        registration_open_at: session.registration_open_at,
        registration_close_at: session.registration_close_at,
      });
    }
    return map;
  }, [catalogQuery.data]);

  const effectiveWorkshopId = useMemo(() => {
    if (selectedWorkshopId && sortedWorkshops.some((w) => w.id === selectedWorkshopId)) {
      return selectedWorkshopId;
    }
    return sortedWorkshops[0]?.id ?? null;
  }, [selectedWorkshopId, sortedWorkshops]);

  const effectiveWorkshop = useMemo(
    () => sortedWorkshops.find((w) => w.id === effectiveWorkshopId) ?? null,
    [sortedWorkshops, effectiveWorkshopId],
  );

  const effectiveSessionId = useMemo(() => {
    if (!effectiveWorkshop) return null;
    if (
      selectedSessionId &&
      effectiveWorkshop.sessions.some((s) => s.id === selectedSessionId)
    ) {
      return selectedSessionId;
    }
    return effectiveWorkshop.sessions[0]?.id ?? null;
  }, [effectiveWorkshop, selectedSessionId]);

  const registrantsQuery = useAdminWorkshopSessionRegistrants(
    effectiveSessionId,
    isAdmin,
  );

  const handleSelectWorkshop = (workshopId: string) => {
    setSelectedWorkshopId(workshopId);
    const nextWorkshop = sortedWorkshops.find((w) => w.id === workshopId);
    setSelectedSessionId(nextWorkshop?.sessions[0]?.id ?? null);
  };

  const handleConfirmCancel = () => {
    if (!pendingCancel || !effectiveSessionId) return;
    setCancelError(null);
    cancelMutation.mutate(
      {
        registrationId: pendingCancel.registration_id,
        sessionId: effectiveSessionId,
        reason: cancelReason,
      },
      {
        onSuccess: () => {
          setPendingCancel(null);
          setCancelError(null);
          setSuccessOpen(true);
        },
        onError: (error) => {
          setCancelError(extractCancelErrorMessage(error));
        },
      },
    );
  };

  const handleToggleAttendance = (
    registrant: AdminWorkshopRegistrant,
    joined: boolean,
  ) => {
    if (!effectiveSessionId) return;
    setAttendanceError(null);
    setUpdatingAttendanceId(registrant.registration_id);
    attendanceMutation.mutate(
      {
        registrationId: registrant.registration_id,
        sessionId: effectiveSessionId,
        joined,
      },
      {
        onError: (error) => {
          setAttendanceError(
            axios.isAxiosError(error) && typeof error.response?.data?.message === "string"
              ? error.response.data.message
              : "ไม่สามารถอัปเดตสถานะการเข้าห้องได้ กรุณาลองใหม่อีกครั้ง",
          );
        },
        onSettled: () => {
          setUpdatingAttendanceId(null);
        },
      },
    );
  };

  return (
    <>
      <AdminWorkshopView
        workshops={sortedWorkshops}
        sessionTimings={sessionTimings}
        selectedWorkshopId={effectiveWorkshopId}
        onSelectWorkshop={handleSelectWorkshop}
        selectedSessionId={effectiveSessionId}
        onSelectSession={setSelectedSessionId}
        registrants={registrantsQuery.data?.registrants ?? []}
        now={now}
        isWorkshopsLoading={workshopMetricsQuery.isLoading}
        isRegistrantsLoading={registrantsQuery.isLoading}
        isRegistrantsError={registrantsQuery.isError}
        onRetryRegistrants={() => void registrantsQuery.refetch()}
        onRequestCancel={(registrant) => {
          setCancelReason("สละสิทธิ์");
          setCancelError(null);
          setPendingCancel(registrant);
        }}
        onToggleAttendance={handleToggleAttendance}
        onOpenCheckinQr={setCheckinQrTarget}
        updatingAttendanceId={updatingAttendanceId}
        attendanceError={attendanceError}
      />

      <AdminWorkshopCheckinQrModal
        session={checkinQrTarget}
        onClose={() => setCheckinQrTarget(null)}
      />

      <AdminCancelWorkshopConfirmModal
        open={pendingCancel !== null}
        registrantName={
          pendingCancel
            ? `${pendingCancel.user.first_name} ${pendingCancel.user.last_name}`.trim()
            : ""
        }
        selectedReason={cancelReason}
        onSelectReason={setCancelReason}
        onConfirm={handleConfirmCancel}
        onClose={() => {
          setPendingCancel(null);
          setCancelError(null);
        }}
        isSubmitting={cancelMutation.isPending}
        errorMessage={cancelError}
      />

      <AdminCancelWorkshopSuccessModal
        open={successOpen}
        onClose={() => setSuccessOpen(false)}
      />
    </>
  );
}

/**
 * Route-aware wrapper for `/admin/workshop` (Figma 826:11920 `[F-09] Cancel Workshop`).
 * Supports `?preview=mock` for inspecting and testing the UI with mock data.
 */
export function AdminWorkshopPageWithParams() {
  const searchParams = useSearchParams();
  if (searchParams.get("preview") === "mock") {
    return <MockAdminWorkshopPage />;
  }
  return <AdminWorkshopPage />;
}
