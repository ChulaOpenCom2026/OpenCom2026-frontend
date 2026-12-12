"use client";

import { QrCode } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { useWorkshopCatalog } from "@/features/workshop/hooks/use-workshop";
import type { WorkshopSession } from "@/features/workshop/types";
import { formatTime, formatTimeRange } from "@/features/workshop/utils";
import { cn } from "@/lib/utils";
import type {
  AdminWorkshopMetric,
  AdminWorkshopRegistrant,
  AdminWorkshopSessionMetric,
  WorkshopSessionCheckinQrToken,
} from "../api/admin-monitor.api";
import {
  useAdminQaMetrics,
  useAdminUserMetrics,
  useAdminWorkshopMetrics,
  useAdminWorkshopSessionRegistrants,
} from "../hooks/use-admin-monitor";
import {
  AdminRoundAttendeeList,
  type SelectedWorkshopSessionSummary,
} from "./admin-round-attendee-list";
import { AdminStatsCards } from "./admin-stats-cards";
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

function resolveAdminSessionVisual(
  session: AdminWorkshopSessionMetric,
  timing: SessionTiming | undefined,
  now: number,
  isSelected: boolean,
): { status: SessionVisualStatus; label: string; toneClass: string } {
  const closeAtMs = timing?.registration_close_at
    ? Date.parse(timing.registration_close_at)
    : Date.parse(session.start_at);
  const openAtMs = timing?.registration_open_at ? Date.parse(timing.registration_open_at) : null;

  if (session.is_cancelled || (now > 0 && !Number.isNaN(closeAtMs) && now >= closeAtMs)) {
    return {
      status: "closed",
      label: session.is_cancelled ? "รอบถูกยกเลิก" : "เลยเวลาลงทะเบียน",
      toneClass: isSelected ? "text-deep-ocean" : "text-sapphire-blue",
    };
  }

  if (now > 0 && openAtMs !== null && !Number.isNaN(openAtMs) && now < openAtMs) {
    return {
      status: "not-open-yet",
      label: `รับสมัคร ${formatTime(timing!.registration_open_at!)}`,
      toneClass: "text-morning-blue",
    };
  }

  if (session.registered_count >= session.capacity) {
    return {
      status: "full",
      label: "ไม่มีที่ว่าง",
      toneClass: "text-lotus-pink",
    };
  }

  return {
    status: "open",
    label: `เหลือ ${Math.max(0, session.capacity - session.registered_count)} ที่นั่ง`,
    toneClass: "text-moonlit-lavender",
  };
}

// ---------------------------------------------------------------------------
// Mock dataset for `?preview=mock` (mirrors Figma 805:9859)
// ---------------------------------------------------------------------------
const MOCK_NOW_MS = Date.parse("2026-12-12T10:50:00+07:00");

const MOCK_WORKSHOPS: AdminWorkshopMetric[] = [
  {
    id: "mock-w1",
    name: "Cyber Security · ไขคดีจับคนร้าย",
    location: "ห้อง 501",
    total_registered: 75,
    total_joined: 28,
    sessions: [
      {
        id: "mock-w1-s1",
        start_at: "2026-12-12T10:00:00+07:00",
        end_at: "2026-12-12T10:45:00+07:00",
        capacity: 30,
        is_cancelled: false,
        registered_count: 28,
        joined_count: 28,
      },
      {
        id: "mock-w1-s2",
        start_at: "2026-12-12T11:00:00+07:00",
        end_at: "2026-12-12T11:45:00+07:00",
        capacity: 30,
        is_cancelled: false,
        registered_count: 30,
        joined_count: 0,
      },
      {
        id: "mock-w1-s3",
        start_at: "2026-12-12T13:00:00+07:00",
        end_at: "2026-12-12T13:45:00+07:00",
        capacity: 30,
        is_cancelled: false,
        registered_count: 17,
        joined_count: 0,
      },
      {
        id: "mock-w1-s4",
        start_at: "2026-12-12T14:00:00+07:00",
        end_at: "2026-12-12T14:45:00+07:00",
        capacity: 30,
        is_cancelled: false,
        registered_count: 0,
        joined_count: 0,
      },
    ],
  },
  {
    id: "mock-w2",
    name: "Digital Logic · ปรุงสัตว์เวทมนตร์",
    location: "ห้อง 502",
    total_registered: 75,
    total_joined: 28,
    sessions: [
      {
        id: "mock-w2-s1",
        start_at: "2026-12-12T10:00:00+07:00",
        end_at: "2026-12-12T10:45:00+07:00",
        capacity: 30,
        is_cancelled: false,
        registered_count: 28,
        joined_count: 28,
      },
      {
        id: "mock-w2-s2",
        start_at: "2026-12-12T11:00:00+07:00",
        end_at: "2026-12-12T11:45:00+07:00",
        capacity: 30,
        is_cancelled: false,
        registered_count: 30,
        joined_count: 0,
      },
      {
        id: "mock-w2-s3",
        start_at: "2026-12-12T13:00:00+07:00",
        end_at: "2026-12-12T13:45:00+07:00",
        capacity: 30,
        is_cancelled: false,
        registered_count: 17,
        joined_count: 0,
      },
      {
        id: "mock-w2-s4",
        start_at: "2026-12-12T14:00:00+07:00",
        end_at: "2026-12-12T14:45:00+07:00",
        capacity: 30,
        is_cancelled: false,
        registered_count: 0,
        joined_count: 0,
      },
    ],
  },
  {
    id: "mock-w3",
    name: "Web Development · เว็บตามสั่ง",
    location: "ห้อง 503",
    total_registered: 75,
    total_joined: 28,
    sessions: [
      {
        id: "mock-w3-s1",
        start_at: "2026-12-12T10:00:00+07:00",
        end_at: "2026-12-12T10:45:00+07:00",
        capacity: 30,
        is_cancelled: false,
        registered_count: 28,
        joined_count: 28,
      },
      {
        id: "mock-w3-s2",
        start_at: "2026-12-12T11:00:00+07:00",
        end_at: "2026-12-12T11:45:00+07:00",
        capacity: 30,
        is_cancelled: false,
        registered_count: 30,
        joined_count: 0,
      },
      {
        id: "mock-w3-s3",
        start_at: "2026-12-12T13:00:00+07:00",
        end_at: "2026-12-12T13:45:00+07:00",
        capacity: 30,
        is_cancelled: false,
        registered_count: 17,
        joined_count: 0,
      },
      {
        id: "mock-w3-s4",
        start_at: "2026-12-12T14:00:00+07:00",
        end_at: "2026-12-12T14:45:00+07:00",
        capacity: 30,
        is_cancelled: false,
        registered_count: 0,
        joined_count: 0,
      },
    ],
  },
  {
    id: "mock-w4",
    name: "Mario Hack · แฮกเกมจากตัวเลข",
    location: "ห้อง 504",
    total_registered: 75,
    total_joined: 28,
    sessions: [
      {
        id: "mock-w4-s1",
        start_at: "2026-12-12T10:00:00+07:00",
        end_at: "2026-12-12T10:45:00+07:00",
        capacity: 30,
        is_cancelled: false,
        registered_count: 28,
        joined_count: 28,
      },
      {
        id: "mock-w4-s2",
        start_at: "2026-12-12T11:00:00+07:00",
        end_at: "2026-12-12T11:45:00+07:00",
        capacity: 30,
        is_cancelled: false,
        registered_count: 30,
        joined_count: 0,
      },
      {
        id: "mock-w4-s3",
        start_at: "2026-12-12T13:00:00+07:00",
        end_at: "2026-12-12T13:45:00+07:00",
        capacity: 30,
        is_cancelled: false,
        registered_count: 17,
        joined_count: 0,
      },
      {
        id: "mock-w4-s4",
        start_at: "2026-12-12T14:00:00+07:00",
        end_at: "2026-12-12T14:45:00+07:00",
        capacity: 30,
        is_cancelled: false,
        registered_count: 0,
        joined_count: 0,
      },
    ],
  },
];

const MOCK_TIMINGS = new Map<string, SessionTiming>(
  MOCK_WORKSHOPS.flatMap((w) => [
    [
      w.sessions[0].id,
      {
        registration_open_at: "2026-12-12T09:30:00+07:00",
        registration_close_at: "2026-12-12T10:00:00+07:00",
      },
    ],
    [
      w.sessions[1].id,
      {
        registration_open_at: "2026-12-12T10:30:00+07:00",
        registration_close_at: "2026-12-12T11:00:00+07:00",
      },
    ],
    [
      w.sessions[2].id,
      {
        registration_open_at: "2026-12-12T10:30:00+07:00",
        registration_close_at: "2026-12-12T13:00:00+07:00",
      },
    ],
    [
      w.sessions[3].id,
      {
        registration_open_at: "2026-12-12T13:00:00+07:00",
        registration_close_at: "2026-12-12T14:00:00+07:00",
      },
    ],
  ]),
);

const MOCK_REGISTRANTS: AdminWorkshopRegistrant[] = [
  { first: "โอเพน", last: "คอม", time: "2026-12-12T10:00:57+07:00" },
  { first: "สมชาย", last: "ใจดี", time: "2026-12-12T10:03:45+07:00" },
  { first: "ช่วยด้วย", last: "ฉันเหนื่อย", time: "2026-12-12T10:07:23+07:00" },
  { first: "อุอิอ้า", last: "อุอิ้อ๋า", time: "2026-12-12T10:09:12+07:00" },
  { first: "ชื่ออะไร", last: "ดีนะ", time: "2026-12-12T10:11:56+07:00" },
  { first: "กลางวัน", last: "กินไรดี", time: "2026-12-12T10:15:34+07:00" },
  { first: "อยากนอน", last: "เล่นเกม", time: "2026-12-12T10:21:47+07:00" },
].map((entry, idx) => ({
  registration_id: `mock-reg-${idx + 1}`,
  registered_at: entry.time,
  joined_at: null,
  user: {
    id: `mock-u-${idx + 1}`,
    username: `student0${idx + 1}`,
    title: "นาย",
    first_name: entry.first,
    last_name: entry.last,
    nickname: entry.first,
    phone: "0812345678",
    email: `student0${idx + 1}@example.com`,
    school: "Demo School",
    education_level: "upper_secondary",
    region: "central",
  },
}));

// ---------------------------------------------------------------------------
// Presentational Dashboard Layout (Figma 805:9859)
// ---------------------------------------------------------------------------
interface AdminDashboardViewProps {
  totalUsers: number | null;
  totalQaParticipants: number | null;
  totalWorkshopParticipants: number | null;
  workshops: readonly AdminWorkshopMetric[];
  sessionTimings: ReadonlyMap<string, SessionTiming>;
  selectedSessionId: string | null;
  onSelectSession: (sessionId: string) => void;
  onOpenCheckinQr: (target: AdminCheckinQrSessionTarget) => void;
  registrants: readonly AdminWorkshopRegistrant[];
  now: number;
  isMetricsLoading?: boolean;
  isRegistrantsLoading?: boolean;
  isRegistrantsError?: boolean;
  onRetryRegistrants?: () => void;
}

function AdminDashboardView({
  totalUsers,
  totalQaParticipants,
  totalWorkshopParticipants,
  workshops,
  sessionTimings,
  selectedSessionId,
  onSelectSession,
  onOpenCheckinQr,
  registrants,
  now,
  isMetricsLoading = false,
  isRegistrantsLoading = false,
  isRegistrantsError = false,
  onRetryRegistrants,
}: AdminDashboardViewProps) {
  const sortedWorkshops = useMemo(
    () =>
      [...workshops].sort((a, b) =>
        (a.location ?? a.name).localeCompare(b.location ?? b.name, "th"),
      ),
    [workshops],
  );

  const selectedSessionSummary: SelectedWorkshopSessionSummary | null = useMemo(() => {
    if (!selectedSessionId) return null;
    for (const workshop of sortedWorkshops) {
      const session = workshop.sessions.find((s) => s.id === selectedSessionId);
      if (session) {
        const visual = resolveAdminSessionVisual(
          session,
          sessionTimings.get(session.id),
          now,
          false,
        );
        return {
          sessionId: session.id,
          workshopName: workshop.name,
          location: workshop.location,
          startAt: session.start_at,
          endAt: session.end_at,
          registeredCount: session.registered_count,
          capacity: session.capacity,
          statusLabel: visual.label,
          statusToneClass:
            visual.status === "closed" ? "text-dreamy-sky" : visual.toneClass,
        };
      }
    }
    return null;
  }, [selectedSessionId, sortedWorkshops, sessionTimings, now]);

  return (
    <main className="relative flex min-h-dvh w-full flex-1 flex-col items-center overflow-x-hidden bg-deep-ocean px-4 pt-8 pb-28 sm:px-6 lg:px-10 lg:pt-[136px] lg:pb-16 xl:px-[120px] xl:pt-[152px]">
      {/* Underwater Admin Dashboard background (Figma 805:9859) */}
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
        <header className="flex w-full items-center justify-between">
          <h1 className="font-display text-[44px] leading-[1.2] font-bold tracking-[1.8px] text-white sm:text-[56px] lg:text-[72px] lg:tracking-[2.88px]">
            Admin Dashboard
          </h1>
        </header>

        <div className="flex w-full flex-col items-start gap-6 lg:flex-row">
          {/* Left Column: KPI Stats + Workshop Rooms (792px on desktop) */}
          <div className="flex w-full min-w-0 flex-1 flex-col gap-8 lg:max-w-[792px]">
            <AdminStatsCards
              totalUsers={totalUsers}
              totalQaParticipants={totalQaParticipants}
              totalWorkshopParticipants={totalWorkshopParticipants}
              isLoading={isMetricsLoading}
            />

            <section aria-label="Workshop Overview" className="flex w-full flex-col gap-6">
              <h2 className="font-display text-[32px] leading-[1.2] font-bold tracking-[0.6px] text-white sm:text-[40px]">
                Workshop
              </h2>

              {isMetricsLoading ? (
                <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      className="h-[340px] animate-pulse rounded-[16px] border border-dreamy-sky/25 bg-twilight-indigo/25"
                    />
                  ))}
                </div>
              ) : sortedWorkshops.length === 0 ? (
                <div className="rounded-[16px] border border-dreamy-sky/30 bg-twilight-indigo/20 p-8 text-center text-[16px] text-white/90">
                  ยังไม่มีข้อมูล Workshop ในระบบ
                </div>
              ) : (
                <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">
                  {sortedWorkshops.map((workshop) => (
                    <article
                      key={workshop.id}
                      className="flex flex-col gap-4 rounded-[16px] border border-dreamy-sky/30 bg-twilight-indigo/20 px-2.5 py-3 backdrop-blur-[4px]"
                    >
                      {/* Room Header (Figma 826:10192) */}
                      <div className="flex items-start justify-between gap-2 px-0.5">
                        <div className="flex min-w-0 flex-col gap-1">
                          {workshop.location ? (
                            <p className="text-[16px] leading-[1.6] font-bold text-lotus-pink">
                              {workshop.location}
                            </p>
                          ) : null}
                          <h3 className="text-[20px] leading-[1.2] font-bold tracking-[0.1px] text-white">
                            {getShortWorkshopTitle(workshop.name)}
                          </h3>
                        </div>
                        <div className="shrink-0 text-right text-[16px] leading-[1.4] font-light text-dreamy-sky tabular-nums">
                          <p>{workshop.total_registered}</p>
                          <p>คน</p>
                        </div>
                      </div>

                      {/* Session List (Figma 826:10197) */}
                      <div className="flex flex-col gap-2">
                        {workshop.sessions.length === 0 ? (
                          <p className="px-1 py-2 text-[12px] text-dreamy-sky/70">
                            ยังไม่มีรอบเวลา
                          </p>
                        ) : (
                          workshop.sessions.map((session) => {
                            const isSelected = session.id === selectedSessionId;
                            const visual = resolveAdminSessionVisual(
                              session,
                              sessionTimings.get(session.id),
                              now,
                              isSelected,
                            );

                            return (
                              <div
                                key={session.id}
                                className={cn(
                                  "flex w-full items-center gap-1 rounded-[8px] px-1.5 py-1.5 transition-colors",
                                  isSelected
                                    ? "bg-sapphire-blue"
                                    : "hover:bg-twilight-indigo/45",
                                )}
                              >
                                <button
                                  type="button"
                                  onClick={() => onSelectSession(session.id)}
                                  aria-pressed={isSelected}
                                  className="flex min-w-0 flex-1 cursor-pointer flex-col items-start gap-1.5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lotus-pink"
                                >
                                  <p className="text-[14px] leading-[1.6] font-bold whitespace-nowrap text-white tabular-nums">
                                    รอบ {formatTimeRange(session.start_at, session.end_at)}
                                  </p>
                                  <div
                                    className={cn(
                                      "flex w-full items-baseline gap-2.5 font-bold whitespace-nowrap",
                                      visual.toneClass,
                                    )}
                                  >
                                    <span className="leading-[1.6] tabular-nums">
                                      <span className="text-[16px]">{session.registered_count}</span>
                                      <span className="text-[12px]">/{session.capacity}</span>
                                    </span>
                                    <span className="truncate text-[12px] leading-[1.6]">
                                      {visual.label}
                                    </span>
                                  </div>
                                </button>
                                <button
                                  type="button"
                                  disabled={session.is_cancelled}
                                  title="Check-in QR"
                                  aria-label={`แสดง Check-in QR ${getShortWorkshopTitle(workshop.name)} รอบ ${formatTimeRange(session.start_at, session.end_at)}`}
                                  onClick={() =>
                                    onOpenCheckinQr({
                                      sessionId: session.id,
                                      roomCode: workshop.location ?? "",
                                      workshopTitle: getShortWorkshopTitle(workshop.name),
                                      startAt: session.start_at,
                                      endAt: session.end_at,
                                    })
                                  }
                                  className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[6px] border border-dreamy-sky/40 bg-deep-ocean/70 text-dreamy-sky transition hover:border-lotus-pink hover:bg-lotus-pink hover:text-deep-ocean focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lotus-pink disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <QrCode className="size-4" aria-hidden />
                                </button>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Selected Session & Participant List (384px on desktop) */}
          <AdminRoundAttendeeList
            selectedSession={selectedSessionSummary}
            registrants={registrants}
            isLoading={isRegistrantsLoading}
            isError={isRegistrantsError}
            onRetry={onRetryRegistrants}
          />
        </div>
      </div>
    </main>
  );
}

/** Static loading shell safe for Next.js 16 cacheComponents prerendering */
export function AdminDashboardFallback() {
  return (
    <main className="relative flex min-h-dvh w-full flex-1 flex-col items-center justify-center bg-deep-ocean px-6 py-12">
      <div className="h-12 w-64 animate-pulse rounded bg-white/15" />
    </main>
  );
}

function MockAdminDashboard() {
  const [selectedSessionId, setSelectedSessionId] = useState<string>(
    MOCK_WORKSHOPS[0].sessions[0].id,
  );
  const [checkinQrTarget, setCheckinQrTarget] = useState<AdminCheckinQrSessionTarget | null>(null);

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

  return (
    <>
      <AdminDashboardView
        totalUsers={1248}
        totalQaParticipants={312}
        totalWorkshopParticipants={178}
        workshops={MOCK_WORKSHOPS}
        sessionTimings={MOCK_TIMINGS}
        selectedSessionId={selectedSessionId}
        onSelectSession={setSelectedSessionId}
        onOpenCheckinQr={setCheckinQrTarget}
        registrants={MOCK_REGISTRANTS}
        now={MOCK_NOW_MS}
      />

      <AdminWorkshopCheckinQrModal
        session={checkinQrTarget}
        onClose={() => setCheckinQrTarget(null)}
        fetchToken={fetchMockCheckinQrToken}
      />
    </>
  );
}

export function AdminDashboard() {
  const [now, setNow] = useState(0);
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [checkinQrTarget, setCheckinQrTarget] = useState<AdminCheckinQrSessionTarget | null>(null);

  useEffect(() => {
    const initId = window.setTimeout(() => setNow(Date.now()), 0);
    const intervalId = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => {
      window.clearTimeout(initId);
      window.clearInterval(intervalId);
    };
  }, []);

  const { data: user, isLoading: isAuthLoading } = useCurrentUser();
  const isAdmin = user?.role === "admin";

  const userMetricsQuery = useAdminUserMetrics(isAdmin);
  const qaMetricsQuery = useAdminQaMetrics(isAdmin);
  const workshopMetricsQuery = useAdminWorkshopMetrics(isAdmin);
  const catalogQuery = useWorkshopCatalog(isAdmin);

  const workshops = useMemo(
    () => workshopMetricsQuery.data?.workshops ?? [],
    [workshopMetricsQuery.data],
  );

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

  const firstSessionId = useMemo(() => {
    for (const workshop of workshops) {
      if (workshop.sessions.length > 0) {
        return workshop.sessions[0].id;
      }
    }
    return null;
  }, [workshops]);

  const effectiveSessionId = selectedSessionId ?? firstSessionId;
  const registrantsQuery = useAdminWorkshopSessionRegistrants(effectiveSessionId, isAdmin);

  if (isAuthLoading) {
    return <AdminDashboardFallback />;
  }

  if (!isAdmin) {
    return (
      <main className="relative flex min-h-dvh w-full flex-1 flex-col items-center justify-center overflow-hidden bg-deep-ocean px-6 py-12">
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
        <div className="relative z-10 flex w-full max-w-[400px] flex-col items-center gap-4 rounded-[16px] border border-dreamy-sky/30 bg-twilight-indigo/40 p-8 text-center backdrop-blur-md">
          <h1 className="font-display text-[32px] font-bold text-white">Admin Only</h1>
          <p className="text-[14px] leading-[1.6] text-dreamy-sky">
            {user
              ? "บัญชีของคุณไม่มีสิทธิ์เข้าถึงหน้าผู้ดูแลระบบ"
              : "กรุณาเข้าสู่ระบบด้วยบัญชีผู้ดูแลระบบก่อนเข้าใช้งาน"}
          </p>
          <Link
            href={user ? "/" : "/auth?tab=login&redirect=/admin"}
            className="mt-2 inline-flex h-11 items-center justify-center bg-lotus-pink px-6 text-[14px] font-bold text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean)] transition hover:brightness-105"
          >
            {user ? "กลับหน้าหลัก" : "เข้าสู่ระบบ"}
          </Link>
        </div>
      </main>
    );
  }

  const isMetricsLoading =
    userMetricsQuery.isLoading || qaMetricsQuery.isLoading || workshopMetricsQuery.isLoading;

  return (
    <>
      <AdminDashboardView
        totalUsers={userMetricsQuery.data?.total_registered_users ?? null}
        totalQaParticipants={qaMetricsQuery.data?.total_joined ?? null}
        totalWorkshopParticipants={workshopMetricsQuery.data?.total_registered ?? null}
        workshops={workshops}
        sessionTimings={sessionTimings}
        selectedSessionId={effectiveSessionId}
        onSelectSession={setSelectedSessionId}
        onOpenCheckinQr={setCheckinQrTarget}
        registrants={registrantsQuery.data?.registrants ?? []}
        now={now}
        isMetricsLoading={isMetricsLoading}
        isRegistrantsLoading={registrantsQuery.isLoading}
        isRegistrantsError={registrantsQuery.isError}
        onRetryRegistrants={() => void registrantsQuery.refetch()}
      />

      <AdminWorkshopCheckinQrModal
        session={checkinQrTarget}
        onClose={() => setCheckinQrTarget(null)}
      />
    </>
  );
}

/**
 * Route-aware wrapper: renders live Admin Dashboard by default,
 * and supports `?preview=mock` to inspect the Figma mock state directly.
 */
export function AdminDashboardWithParams() {
  const searchParams = useSearchParams();
  if (searchParams.get("preview") === "mock") {
    return <MockAdminDashboard />;
  }
  return <AdminDashboard />;
}
