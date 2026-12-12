"use client";

import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { SponsorFooter } from "@/components/layout/footer";
import { UnderwaterAmbience } from "@/components/layout/underwater-ambience";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { TopBar } from "@/features/landing/components/top-bar";
import {
  useCancelWorkshopRegistration,
  useMyWorkshopTicket,
  useWorkshopCatalog,
} from "../hooks/use-workshop";
import { MOCK_MY_TICKETS, MOCK_NOW, MOCK_SESSIONS, MOCK_WORKSHOPS } from "../mock-data";
import type { MyWorkshopTicket, Workshop, WorkshopSession } from "../types";
import { formatTimeRange } from "../utils";
import { MyWorkshopTicketList } from "./my-workshop-ticket";
import { WorkshopFilter, type WorkshopTimeSlot } from "./workshop-filter";
import { WorkshopList } from "./workshop-list";
import {
  CancelWorkshopModal,
  CancelledWorkshopModal,
  JoinedWorkshopModal,
} from "./workshop-modals";
import { WorkshopQrScannerModal } from "./workshop-qr-scanner-modal";

function getTimeSlots(sessions: readonly WorkshopSession[]): WorkshopTimeSlot[] {
  const slots = new Map<string, WorkshopTimeSlot>();
  for (const session of sessions) {
    if (!slots.has(session.start_at)) {
      slots.set(session.start_at, {
        startAt: session.start_at,
        label: formatTimeRange(session.start_at, session.end_at),
      });
    }
  }
  return [...slots.values()].sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));
}

/** Default slot: earliest upcoming registered ticket, else first registered slot, else first upcoming slot */
function getDefaultSlot(
  slots: readonly WorkshopTimeSlot[],
  sessions: readonly WorkshopSession[],
  myTickets: readonly MyWorkshopTicket[],
  now: number,
): string {
  const registeredWithSlot = myTickets.filter(
    (ticket) =>
      ticket.status === "registered" &&
      slots.some((slot) => slot.startAt === ticket.session.start_at),
  );
  const upcomingRegistered = registeredWithSlot.find(
    (ticket) => Date.parse(ticket.session.end_at) > now,
  );
  const preferredRegistered = upcomingRegistered ?? registeredWithSlot[0];
  if (preferredRegistered) {
    return preferredRegistered.session.start_at;
  }

  const upcoming = slots.find((slot) =>
    sessions.some((session) => session.start_at === slot.startAt && Date.parse(session.end_at) > now),
  );
  return (upcoming ?? slots[0])?.startAt ?? "";
}

interface WorkshopPageViewProps {
  workshops: readonly Workshop[];
  sessions: readonly WorkshopSession[];
  myTickets: readonly MyWorkshopTicket[];
  now: number;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  cancellingRegistrationId?: string | null;
  ticketToCancel: MyWorkshopTicket | null;
  onRequestCancel: (ticket: MyWorkshopTicket) => void;
  onCancelDialogOpenChange: (open: boolean) => void;
  cancelSuccessOpen: boolean;
  onCancelSuccessOpenChange: (open: boolean) => void;
  joinedOpen: boolean;
  onJoinedOpenChange: (open: boolean) => void;
  scannerOpen: boolean;
  onScannerOpenChange: (open: boolean) => void;
  onConfirmCancel: () => void;
  onScanQrClick: () => void;
}

function WorkshopPageView({
  workshops,
  sessions,
  myTickets,
  now,
  isLoading = false,
  isError = false,
  onRetry,
  cancellingRegistrationId = null,
  ticketToCancel,
  onRequestCancel,
  onCancelDialogOpenChange,
  cancelSuccessOpen,
  onCancelSuccessOpenChange,
  joinedOpen,
  onJoinedOpenChange,
  scannerOpen,
  onScannerOpenChange,
  onConfirmCancel,
  onScanQrClick,
}: WorkshopPageViewProps) {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const slots = useMemo(() => getTimeSlots(sessions), [sessions]);
  const [selectedSlot, setSelectedSlot] = useState<string>("");

  const activeTickets = useMemo(
    () => myTickets.filter((ticket) => ticket.status === "registered"),
    [myTickets],
  );

  function handleBack() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/");
  }

  const effectiveSlot =
    selectedSlot && slots.some((slot) => slot.startAt === selectedSlot)
      ? selectedSlot
      : getDefaultSlot(slots, sessions, activeTickets, now);

  const slotSessions = useMemo(
    () => sessions.filter((session) => session.start_at === effectiveSlot),
    [sessions, effectiveSlot],
  );

  return (
    <main className="relative max-lg:-mb-28 flex min-h-dvh w-full flex-1 flex-col items-center overflow-clip bg-deep-ocean pb-48 lg:pb-16">
      {/* Underwater ocean background (Figma node 556:2978) */}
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

      <TopBar user={user} time={user ? "Back" : "Guest"} onBack={handleBack} sticky />

      <div className="relative z-20 flex w-full max-w-[402px] flex-col items-center">
        <div className="flex w-full flex-col items-center gap-8 px-6 pt-4 pb-6">
          <header className="flex w-full flex-col items-center gap-1 text-center">
            <div className="flex w-full items-center justify-between">
              <div className="shrink-0 animate-[contact-mascot-enter_540ms_cubic-bezier(0.34,1.56,0.64,1)_80ms_both] will-change-transform motion-reduce:animate-none">
                <div className="animate-[contact-jellyfish-drift_4.5s_ease-in-out_infinite] will-change-transform motion-reduce:animate-none">
                  <Image
                    src="/images/workshop/mascot-jellyfish.png"
                    alt=""
                    width={64}
                    height={64}
                    priority
                    className="block size-16 shrink-0 object-contain"
                  />
                </div>
              </div>
              <h1 className="animate-[landing-logo-enter_520ms_cubic-bezier(0.22,1,0.36,1)_40ms_both] font-display text-[48px] leading-[1.2] font-bold tracking-[0.96px] text-white motion-reduce:animate-none">
                Workshop
              </h1>
              <div className="shrink-0 animate-[contact-mascot-enter_540ms_cubic-bezier(0.34,1.56,0.64,1)_140ms_both] will-change-transform motion-reduce:animate-none">
                <div
                  style={{ animationDelay: "-1.4s" }}
                  className="animate-[landing-octopus-bob_4.2s_ease-in-out_infinite] will-change-transform motion-reduce:animate-none"
                >
                  <Image
                    src="/images/workshop/mascot-turtle.png"
                    alt=""
                    width={56}
                    height={56}
                    priority
                    className="block size-14 shrink-0 object-contain"
                  />
                </div>
              </div>
            </div>
            <p className="animate-[landing-fade-up_480ms_cubic-bezier(0.22,1,0.36,1)_160ms_both] text-[14px] leading-[1.6] font-light text-white motion-reduce:animate-none">
              กิจกรรมลงมือทำสำหรับน้อง ม.ปลาย ห้องละ 1 หัวข้อ รอบละไม่เกิน 45 นาที ไม่ต้องมีพื้นฐาน
              ให้น้องลองเป็นวิศวะคอมผ่านเกมสั้น ๆ
            </p>
          </header>

          {activeTickets.length > 0 ? (
            <MyWorkshopTicketList
              tickets={activeTickets}
              onCancel={onRequestCancel}
              cancellingRegistrationId={cancellingRegistrationId}
            />
          ) : null}

          {slots.length > 0 ? (
            <div className="w-full animate-[home-section-enter_460ms_cubic-bezier(0.22,1,0.36,1)_220ms_both] motion-reduce:animate-none">
              <WorkshopFilter slots={slots} selected={effectiveSlot} onSelect={setSelectedSlot} />
            </div>
          ) : null}

          {isLoading ? (
            <div
              className="flex w-full flex-col gap-6"
              aria-busy="true"
              aria-label="กำลังโหลดรายการ Workshop"
            >
              {[0, 1].map((idx) => (
                <div
                  key={idx}
                  className="h-[290px] w-full animate-pulse bg-white/90 shadow-[0_4px_0_0_var(--color-dreamy-sky),4px_0_0_0_var(--color-dreamy-sky),0_-4px_0_0_var(--color-dreamy-sky),-4px_0_0_0_var(--color-dreamy-sky)]"
                />
              ))}
            </div>
          ) : isError ? (
            <div className="flex w-full flex-col items-center gap-3 bg-white/10 p-6 text-center text-white">
              <p className="text-[14px] leading-[1.6]">ไม่สามารถโหลดรายการ Workshop ได้ในขณะนี้</p>
              {onRetry ? (
                <button
                  type="button"
                  onClick={onRetry}
                  className="cursor-pointer bg-white px-4 py-2 text-[14px] font-bold text-deep-ocean"
                >
                  ลองใหม่อีกครั้ง
                </button>
              ) : null}
            </div>
          ) : workshops.length === 0 ? (
            <p className="w-full py-8 text-center text-[14px] leading-[1.6] font-light text-white/90">
              ยังไม่มีรายการ Workshop ที่เปิดให้บริการในขณะนี้
            </p>
          ) : sessions.length === 0 ? (
            <p className="w-full py-8 text-center text-[14px] leading-[1.6] font-light text-white/90">
              ยังไม่มีรอบเวลาของ Workshop ในขณะนี้
            </p>
          ) : (
            <WorkshopList
              key={effectiveSlot}
              workshops={workshops}
              sessions={slotSessions}
              myTickets={activeTickets}
              now={now}
            />
          )}
        </div>
      </div>

      <SponsorFooter />

      {/* Floating Scan QR CTA button above the submarine bottom navigation bar (Figma 556:3016) */}
      <div className="pointer-events-none fixed inset-x-0 bottom-[120px] z-40 flex justify-center px-6">
        <div className="w-full max-w-[352px] animate-[navbar-float-in_520ms_cubic-bezier(0.22,1,0.36,1)_280ms_both] will-change-transform motion-reduce:animate-none">
          <button
            type="button"
            onClick={onScanQrClick}
            className={
              "pointer-events-auto flex h-14 w-full cursor-pointer items-center justify-center gap-2 bg-lotus-pink px-8 py-4 text-[20px] leading-[1.2] font-bold tracking-[0.1px] whitespace-nowrap text-white " +
              "shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-8px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-8px_0_0_var(--color-lotus-pink-shadow)] " +
              "transition-[transform,filter] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0.5 active:scale-[0.99] " +
              "focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-lotus-pink motion-reduce:transition-none"
            }
          >
            <Image
              src="/images/workshop/scan-qr-code.svg"
              alt=""
              width={20}
              height={20}
              unoptimized
              className="block shrink-0"
            />
            แสกน QR ที่โต๊ะลงทะเบียน
          </button>
        </div>
      </div>

      <CancelWorkshopModal
        open={ticketToCancel !== null}
        onOpenChange={onCancelDialogOpenChange}
        onConfirmCancel={onConfirmCancel}
        isPending={Boolean(cancellingRegistrationId)}
        ticket={ticketToCancel}
      />

      <CancelledWorkshopModal
        open={cancelSuccessOpen}
        onOpenChange={onCancelSuccessOpenChange}
      />

      <JoinedWorkshopModal open={joinedOpen} onOpenChange={onJoinedOpenChange} />

      <WorkshopQrScannerModal open={scannerOpen} onOpenChange={onScannerOpenChange} />
    </main>
  );
}

/** Preview mode (`?preview=mock`) using the Figma mock dataset */
function MockWorkshopPage() {
  const [sessions, setSessions] = useState<readonly WorkshopSession[]>(MOCK_SESSIONS);
  const [myTickets, setMyTickets] = useState<MyWorkshopTicket[]>(() => [...MOCK_MY_TICKETS]);
  const [ticketToCancel, setTicketToCancel] = useState<MyWorkshopTicket | null>(null);
  const [cancelSuccessOpen, setCancelSuccessOpen] = useState(false);
  const [joinedOpen, setJoinedOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);

  function handleConfirmCancel() {
    if (!ticketToCancel) return;
    const cancelledRegistrationId = ticketToCancel.registration_id;
    const cancelledSessionId = ticketToCancel.session.id;
    setSessions((current) =>
      current.map((session) =>
        session.id === cancelledSessionId && typeof session.registered_count === "number"
          ? { ...session, registered_count: Math.max(0, session.registered_count - 1) }
          : session,
      ),
    );
    setMyTickets((current) =>
      current.filter((ticket) => ticket.registration_id !== cancelledRegistrationId),
    );
    setTicketToCancel(null);
    setCancelSuccessOpen(true);
  }

  function handleScanQrClick() {
    setScannerOpen(true);
  }

  return (
    <WorkshopPageView
      workshops={MOCK_WORKSHOPS}
      sessions={sessions}
      myTickets={myTickets}
      now={Date.parse(MOCK_NOW)}
      ticketToCancel={ticketToCancel}
      onRequestCancel={setTicketToCancel}
      onCancelDialogOpenChange={(open) => {
        if (!open) setTicketToCancel(null);
      }}
      cancelSuccessOpen={cancelSuccessOpen}
      onCancelSuccessOpenChange={setCancelSuccessOpen}
      joinedOpen={joinedOpen}
      onJoinedOpenChange={setJoinedOpen}
      scannerOpen={scannerOpen}
      onScannerOpenChange={setScannerOpen}
      onConfirmCancel={handleConfirmCancel}
      onScanQrClick={handleScanQrClick}
    />
  );
}

/** Live mode connected to `/api/workshops/*` backend endpoints */
export function WorkshopPage({ initialJoined = false }: { initialJoined?: boolean } = {}) {
  const router = useRouter();
  const [ticketToCancel, setTicketToCancel] = useState<MyWorkshopTicket | null>(null);
  const [cancelSuccessOpen, setCancelSuccessOpen] = useState(false);
  const [joinedOpen, setJoinedOpen] = useState(initialJoined);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [now, setNow] = useState(0);

  useEffect(() => {
    if (initialJoined) {
      router.replace("/workshops", { scroll: false });
    }
  }, [initialJoined, router]);

  useEffect(() => {
    const initId = window.setTimeout(() => {
      setNow(Date.now());
    }, 0);
    const timerId = window.setInterval(() => {
      setNow(Date.now());
    }, 30_000);
    return () => {
      window.clearTimeout(initId);
      window.clearInterval(timerId);
    };
  }, []);

  const { data: currentUser } = useCurrentUser();
  const isAuthenticated = Boolean(currentUser);

  const {
    data: catalog,
    isLoading: isCatalogLoading,
    isError: isCatalogError,
    refetch: refetchCatalog,
  } = useWorkshopCatalog();
  const { data: myTickets = [] } = useMyWorkshopTicket(isAuthenticated);
  const cancelMutation = useCancelWorkshopRegistration();

  function handleConfirmCancel() {
    if (!ticketToCancel) {
      return;
    }

    cancelMutation.mutate(ticketToCancel.registration_id, {
      onSuccess: () => {
        setTicketToCancel(null);
        setCancelSuccessOpen(true);
      },
      onError: (error) => {
        toast.error(error.message || "ไม่สามารถยกเลิกการลงทะเบียนได้ กรุณาลองใหม่อีกครั้ง");
      },
    });
  }

  function handleScanQrClick() {
    if (!isAuthenticated) {
      toast.info("กรุณาเข้าสู่ระบบก่อนลงทะเบียน Workshop");
      router.push("/auth?tab=login");
      return;
    }

    setScannerOpen(true);
  }

  return (
    <WorkshopPageView
      workshops={catalog?.workshops ?? []}
      sessions={catalog?.sessions ?? []}
      myTickets={myTickets}
      now={now}
      isLoading={isCatalogLoading}
      isError={isCatalogError}
      onRetry={() => void refetchCatalog()}
      cancellingRegistrationId={cancelMutation.isPending ? (cancelMutation.variables ?? null) : null}
      ticketToCancel={ticketToCancel}
      onRequestCancel={setTicketToCancel}
      onCancelDialogOpenChange={(open) => {
        if (!open) setTicketToCancel(null);
      }}
      cancelSuccessOpen={cancelSuccessOpen}
      onCancelSuccessOpenChange={setCancelSuccessOpen}
      joinedOpen={joinedOpen}
      onJoinedOpenChange={setJoinedOpen}
      scannerOpen={scannerOpen}
      onScannerOpenChange={setScannerOpen}
      onConfirmCancel={handleConfirmCancel}
      onScanQrClick={handleScanQrClick}
    />
  );
}

/** Static loading shell safe for Next.js 16 cacheComponents prerendering */
export function WorkshopPageFallback() {
  return (
    <main className="relative max-lg:-mb-28 flex min-h-dvh w-full flex-1 flex-col items-center overflow-hidden bg-deep-ocean pb-48 lg:pb-16">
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
      <div className="relative z-20 flex w-full max-w-[402px] flex-col items-center gap-6 px-6 pt-24">
        <div className="h-14 w-56 animate-pulse rounded bg-white/20" />
        <div className="h-[290px] w-full animate-pulse bg-white/80" />
      </div>
    </main>
  );
}

/**
 * Route-aware wrapper: renders the live backend-connected Workshop page by default,
 * and supports `?preview=mock` for inspecting all Figma states with mock data.
 */
export function WorkshopPageWithParams() {
  const searchParams = useSearchParams();
  if (searchParams.get("preview") === "mock") {
    return <MockWorkshopPage />;
  }
  const joined = searchParams.get("joined") === "true";
  return <WorkshopPage key={joined ? "joined" : "live"} initialJoined={joined} />;
}
