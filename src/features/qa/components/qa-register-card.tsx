"use client";

import { useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { cn } from "@/lib/utils";
import type { MyQaTicket, PublicQaSession } from "../api/qa.api";
import {
  QA_MY_TICKET_QUERY_KEY,
  useCancelQaTicket,
  useJoinQaSession,
  useMyQaTicket,
  useMyQaTicketStream,
  usePublicQaSessionStream,
  useQaCountdown,
  useQaSessions,
} from "../hooks/use-qa";
import {
  QA_CHECKIN_WINDOW_SECONDS,
  formatQueueNumber,
  isQaQueueState,
  type QaQueueData,
  type QaQueueState,
} from "../types";
import { QaPixelButton, QaPixelLinkButton } from "./pixel-button";
import { QaCountdownRing } from "./qa-countdown-ring";
import { CancelQueueModal, JoinedQueueModal } from "./qa-modals";
import { QueueStatus } from "./queue-status";
import { TicketDivider } from "./ticket-divider";

const DEFAULT_VENUE_NAME = "ตึก 100 ปี ห้อง 402, 403";
const DEFAULT_VENUE_IMAGE = "/images/event-map/qa.webp";

/** Preload all modal and secondary-state icons so interactions never flash missing images. */
const PRELOAD_QA_ASSETS = [
  "/images/qa/modal-close.svg",
  "/images/qa/circle-check-navy.svg",
  "/images/qa/triangle-alert.svg",
  "/images/qa/clock-alert.svg",
  "/images/qa/circle-check-pink.svg",
  "/images/qa/map-pin.svg",
  "/images/qa/map-icon.svg",
  "/images/qa/notch-blush-top.svg",
  "/images/qa/notch-blush-bottom.svg",
] as const;

function getPresetQueueData(state: QaQueueState): QaQueueData {
  switch (state) {
    case "waiting":
      return {
        state: "waiting",
        currentQueueNo: 67,
        waitingCount: 18,
        userQueueNo: 69,
        queuesAhead: 2,
        remainingSeconds: 180,
        totalSeconds: QA_CHECKIN_WINDOW_SECONDS,
        canCancel: true,
        venueName: DEFAULT_VENUE_NAME,
        venueImageSrc: DEFAULT_VENUE_IMAGE,
      };
    case "called":
      return {
        state: "called",
        currentQueueNo: 69,
        waitingCount: 16,
        userQueueNo: 69,
        remainingSeconds: 162, // 02:42
        totalSeconds: QA_CHECKIN_WINDOW_SECONDS,
        canCancel: false,
        venueName: DEFAULT_VENUE_NAME,
        venueImageSrc: DEFAULT_VENUE_IMAGE,
      };
    case "skipped":
      return {
        state: "skipped",
        currentQueueNo: 70,
        waitingCount: 15,
        userQueueNo: 69,
        remainingSeconds: 72, // 01:12
        totalSeconds: QA_CHECKIN_WINDOW_SECONDS,
        canCancel: false,
        venueName: DEFAULT_VENUE_NAME,
        venueImageSrc: DEFAULT_VENUE_IMAGE,
      };
    case "expired":
      return {
        state: "expired",
        currentQueueNo: 70,
        waitingCount: 15,
        userQueueNo: 69,
        remainingSeconds: 0,
        totalSeconds: QA_CHECKIN_WINDOW_SECONDS,
        canCancel: false,
        venueName: DEFAULT_VENUE_NAME,
        venueImageSrc: DEFAULT_VENUE_IMAGE,
      };
    case "checked_in":
      return {
        state: "checked_in",
        currentQueueNo: 70,
        waitingCount: 15,
        userQueueNo: 69,
        remainingSeconds: 0,
        totalSeconds: QA_CHECKIN_WINDOW_SECONDS,
        canCancel: false,
        venueName: DEFAULT_VENUE_NAME,
        venueImageSrc: DEFAULT_VENUE_IMAGE,
      };
    case "not_joined":
    default:
      return {
        state: "not_joined",
        currentQueueNo: null,
        waitingCount: null,
        userQueueNo: null,
        remainingSeconds: 180,
        totalSeconds: QA_CHECKIN_WINDOW_SECONDS,
        canCancel: false,
        venueName: DEFAULT_VENUE_NAME,
        venueImageSrc: DEFAULT_VENUE_IMAGE,
      };
  }
}

function selectActiveSession(
  sessions: PublicQaSession[] | undefined,
  ticket: MyQaTicket | null | undefined,
): PublicQaSession | null {
  if (!sessions || sessions.length === 0) {
    return null;
  }

  if (ticket) {
    const matched = sessions.find((s) => s.id === ticket.session.id);
    if (matched) {
      return matched;
    }
  }

  return sessions.find((s) => s.queue_is_open) ?? sessions[0] ?? null;
}

function mapTicketToQueueData(
  ticket: MyQaTicket | null | undefined,
  activeSession: PublicQaSession | null,
  remainingSeconds: number | null,
): QaQueueData {
  const venueName =
    ticket?.session.location ?? activeSession?.location ?? DEFAULT_VENUE_NAME;
  const totalSeconds =
    activeSession?.call_grace_seconds ?? QA_CHECKIN_WINDOW_SECONDS;

  if (!ticket || ticket.display_status === "cancelled") {
    return {
      state: "not_joined",
      currentQueueNo:
        ticket?.session.current_queue_no ?? activeSession?.current_queue_no ?? null,
      waitingCount:
        ticket?.session.waiting_count ?? activeSession?.waiting_count ?? null,
      userQueueNo: null,
      remainingSeconds: totalSeconds,
      totalSeconds,
      canCancel: false,
      venueName,
      venueImageSrc: DEFAULT_VENUE_IMAGE,
    };
  }

  let state: QaQueueState = "not_joined";
  if (ticket.display_status === "waiting") {
    state = "waiting";
  } else if (ticket.display_status === "called") {
    if (ticket.call_expires_at && remainingSeconds !== null && remainingSeconds <= 0) {
      state = "expired";
    } else if (ticket.in_grace_zone) {
      state = "skipped";
    } else {
      state = "called";
    }
  } else if (ticket.display_status === "skipped") {
    state = "expired";
  } else if (ticket.display_status === "joined") {
    state = "checked_in";
  }

  return {
    state,
    currentQueueNo: ticket.session.current_queue_no,
    waitingCount: ticket.session.waiting_count,
    userQueueNo: ticket.queue_no,
    queuesAhead: ticket.queues_ahead,
    remainingSeconds: remainingSeconds ?? totalSeconds,
    totalSeconds,
    canCancel: ticket.can_cancel,
    venueName,
    venueImageSrc: DEFAULT_VENUE_IMAGE,
  };
}

interface QaRegisterCardViewProps {
  queue: QaQueueData;
  isJoinDisabled?: boolean;
  isJoining?: boolean;
  joinButtonLabel?: string;
  rejoinButtonLabel?: string;
  showLoginPrompt?: boolean;
  isCancelling?: boolean;
  isJoinedModalOpen: boolean;
  onJoinedModalOpenChange: (open: boolean) => void;
  isCancelModalOpen: boolean;
  onCancelModalOpenChange: (open: boolean) => void;
  onJoinQueue: () => void;
  onRequestCancel: () => void;
  onConfirmCancel: () => void;
}

function QaRegisterCardView({
  queue,
  isJoinDisabled = false,
  isJoining = false,
  joinButtonLabel = "เข้าคิว (Join Queue)",
  rejoinButtonLabel = "เข้าคิวใหม่ (Join Queue)",
  showLoginPrompt = false,
  isCancelling = false,
  isJoinedModalOpen,
  onJoinedModalOpenChange,
  isCancelModalOpen,
  onCancelModalOpenChange,
  onJoinQueue,
  onRequestCancel,
  onConfirmCancel,
}: QaRegisterCardViewProps) {
  useEffect(() => {
    for (const src of PRELOAD_QA_ASSETS) {
      const img = new window.Image();
      img.src = src;
    }
  }, []);

  const isBlushCard = queue.state === "called" || queue.state === "skipped";
  const isIndigoStub = queue.state === "not_joined";
  const userQueueNo = queue.userQueueNo ?? 0;
  const queuesAhead =
    queue.queuesAhead ??
    Math.max(0, userQueueNo - (queue.currentQueueNo ?? 0));
  const graceMinutes = Math.max(
    1,
    Math.round((queue.totalSeconds ?? QA_CHECKIN_WINDOW_SECONDS) / 60),
  );

  return (
    <>
      <section
        aria-label="Q&A Session Queue"
        className="flex w-full max-w-[354px] animate-[home-card-enter_520ms_cubic-bezier(0.22,1,0.36,1)_80ms_both] flex-col items-center will-change-transform motion-reduce:animate-none"
      >
        {/* Top ticket half */}
        <div
          className={cn(
            "w-full overflow-clip rounded-t-[16px] p-6 transition-colors duration-300 ease-out motion-reduce:transition-none",
            isBlushCard ? "bg-blush-dawn" : "bg-white",
          )}
        >
          <div
            key={`top-${queue.state}`}
            className={cn(
              "flex w-full flex-col items-center animate-[qa-card-enter_320ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none",
              queue.state === "not_joined" ? "gap-6" : "gap-4 text-center",
            )}
          >
            {queue.state === "not_joined" && (
              <>
                <div className="flex w-full flex-col items-center gap-2">
                  <div className="flex w-full flex-col items-center">
                    <div className="flex items-start gap-1">
                      <div className="animate-[contact-mascot-enter_520ms_cubic-bezier(0.34,1.56,0.64,1)_100ms_both] will-change-transform motion-reduce:animate-none">
                        <div className="relative size-[80px] shrink-0 animate-[landing-octopus-bob_3.8s_ease-in-out_infinite] will-change-transform motion-reduce:animate-none">
                          <Image
                            src="/images/qa/mascot-axolotl.png"
                            alt="OpenCom Axolotl mascot"
                            width={80}
                            height={80}
                            priority
                            className="block size-[80px] -scale-x-100 object-cover"
                          />
                        </div>
                      </div>
                      <div className="animate-[contact-mascot-enter_520ms_cubic-bezier(0.34,1.56,0.64,1)_170ms_both] will-change-transform motion-reduce:animate-none">
                        <div
                          style={{ animationDelay: "-1.6s" }}
                          className="relative size-[80px] shrink-0 animate-[landing-octopus-bob_4.2s_ease-in-out_infinite] will-change-transform motion-reduce:animate-none"
                        >
                          <Image
                            src="/images/qa/mascot-humanoid.png"
                            alt="OpenCom Humanoid mascot"
                            width={80}
                            height={80}
                            priority
                            className="block size-[80px] object-cover"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex w-full flex-col items-center text-center">
                      <h1 className="w-full animate-[landing-fade-up_480ms_cubic-bezier(0.22,1,0.36,1)_120ms_both] leading-[1.2] font-bold text-deep-ocean motion-reduce:animate-none">
                        <span className="font-display text-[48px] tracking-[0.96px]">
                          Q
                        </span>
                        <span className="font-display text-[48px] tracking-[0.96px] text-lotus-pink">
                          &amp;
                        </span>
                        <span className="font-display text-[48px] tracking-[0.96px]">
                          A
                        </span>{" "}
                        <span className="font-sans text-[24px] tracking-[0.24px]">
                          Session
                        </span>
                      </h1>
                      <p className="w-full animate-[landing-fade-up_480ms_cubic-bezier(0.22,1,0.36,1)_170ms_both] text-[16px] leading-[1.6] font-bold text-twilight-indigo motion-reduce:animate-none">
                        ถาม-ตอบตัวต่อตัวกับรุ่นพี่
                      </p>
                    </div>
                  </div>

                  <p className="w-full animate-[landing-fade-up_480ms_cubic-bezier(0.22,1,0.36,1)_220ms_both] text-center text-[14px] font-light leading-[1.6] text-deep-ocean motion-reduce:animate-none">
                    มีข้อสงสัยเกี่ยวกับการเรียน การใช้ชีวิต หรือการเตรียมตัวสอบของวิศวะคอมไหม
                    สามารถกดเข้าคิวเพื่อมาพูดคุยกันได้เลย!
                  </p>
                </div>

                <div className="flex w-full animate-[landing-fade-up_480ms_cubic-bezier(0.22,1,0.36,1)_270ms_both] flex-col items-center gap-4 motion-reduce:animate-none">
                  <QaPixelButton
                    color="pink"
                    size="md"
                    disabled={isJoinDisabled || isJoining}
                    onClick={onJoinQueue}
                  >
                    {isJoining ? "กำลังเข้าคิว..." : joinButtonLabel}
                  </QaPixelButton>
                  {showLoginPrompt && (
                    <p className="text-center text-[12px] font-medium leading-[1.6] text-deep-ocean">
                      ยังไม่ได้เข้าสู่ระบบ?{" "}
                      <Link
                        href="/auth?tab=login"
                        className="font-bold text-lotus-pink underline underline-offset-2 hover:opacity-80"
                      >
                        เข้าสู่ระบบเลย
                      </Link>
                    </p>
                  )}
                  <div className="flex w-full items-center justify-center gap-2">
                    <Image
                      src="/images/qa/clock-info.svg"
                      alt=""
                      width={16}
                      height={16}
                      unoptimized
                      loading="eager"
                      className="block size-4 shrink-0"
                    />
                    <p className="text-center text-[12px] font-bold leading-[1.6] text-deep-ocean">
                      เมื่อถึงคิวแล้ว ต้องมาแสดงตัวที่หน้างานภายใน{" "}
                      <span className="text-azure-blue">{graceMinutes} นาที</span>
                    </p>
                  </div>
                </div>
              </>
            )}

            {queue.state === "waiting" && (
              <>
                <div className="flex flex-col items-center gap-1 leading-[1.2]">
                  <h1 className="text-[20px] font-bold tracking-[0.1px] text-deep-ocean">
                    บัตรคิวของคุณ
                  </h1>
                  <p className="animate-[qa-number-pop_380ms_cubic-bezier(0.22,1,0.36,1)_60ms_both] font-display text-[48px] font-bold tracking-[0.96px] text-lotus-pink tabular-nums motion-reduce:animate-none">
                    {formatQueueNumber(userQueueNo)}
                  </p>
                </div>
                <p className="animate-[qa-content-fade-up_300ms_cubic-bezier(0.22,1,0.36,1)_100ms_both] text-deep-ocean motion-reduce:animate-none">
                  <span className="text-[16px] font-light leading-[1.6]">รออีก</span>{" "}
                  <span className="text-[20px] font-bold leading-[1.2] tracking-[0.1px] text-azure-blue tabular-nums">
                    {queuesAhead} คิว
                  </span>
                </p>
              </>
            )}

            {(queue.state === "called" || queue.state === "skipped") && (
              <>
                <div className="flex flex-col items-center gap-2 text-deep-ocean">
                  <h1 className="text-[20px] font-bold leading-[1.2] tracking-[0.1px]">
                    {queue.state === "called"
                      ? "ถึงคิวของคุณแล้ว!"
                      : "ถูกข้ามคิวแล้ว แต่ยังไปทันนะ"}
                  </h1>
                  <p className="text-[16px] leading-[1.6]">
                    <span className="font-light">บัตรคิว</span>{" "}
                    <span className="font-bold text-lotus-pink tabular-nums">
                      {formatQueueNumber(userQueueNo)}
                    </span>
                  </p>
                </div>
                <QaCountdownRing
                  remainingSeconds={queue.remainingSeconds}
                  totalSeconds={queue.totalSeconds}
                  variant={queue.state}
                />
              </>
            )}

            {queue.state === "expired" && (
              <>
                <div className="animate-[qa-icon-wobble_440ms_ease-out_40ms_both] motion-reduce:animate-none">
                  <Image
                    src="/images/qa/clock-alert.svg"
                    alt=""
                    width={64}
                    height={64}
                    unoptimized
                    loading="eager"
                    className="block shrink-0"
                  />
                </div>
                <div className="flex flex-col items-center gap-2 text-deep-ocean">
                  <h1 className="text-[20px] font-bold leading-[1.2] tracking-[0.1px]">
                    หมดเวลาแล้ว
                  </h1>
                  <p className="text-[16px] leading-[1.6]">
                    <span className="font-light">บัตรคิว</span>{" "}
                    <span className="font-bold text-lotus-pink tabular-nums">
                      {formatQueueNumber(userQueueNo)}
                    </span>{" "}
                    <span className="font-light">ถูกตัดสิทธิ์</span>
                  </p>
                </div>
                <p className="w-full font-display text-[48px] font-bold leading-[1.2] tracking-[0.96px] text-dreamy-sky tabular-nums">
                  00:00
                </p>
              </>
            )}

            {queue.state === "checked_in" && (
              <>
                <div className="animate-[qa-icon-pop_420ms_cubic-bezier(0.22,1,0.36,1)_40ms_both] motion-reduce:animate-none">
                  <Image
                    src="/images/qa/circle-check-pink.svg"
                    alt=""
                    width={64}
                    height={64}
                    unoptimized
                    loading="eager"
                    className="block shrink-0"
                  />
                </div>
                <div className="flex flex-col items-center gap-2 text-deep-ocean">
                  <h1 className="text-[20px] font-bold leading-[1.2] tracking-[0.1px]">
                    เข้าร่วมสำเร็จ
                  </h1>
                  <p className="text-[16px] leading-[1.6]">
                    <span className="font-light">บัตรคิว</span>{" "}
                    <span className="font-bold text-lotus-pink tabular-nums">
                      {formatQueueNumber(userQueueNo)}
                    </span>
                  </p>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Perforated ticket divider */}
        <TicketDivider
          tone={isBlushCard ? "blush" : "white"}
          bottomTone={isIndigoStub ? "indigo" : isBlushCard ? "blush" : "white"}
        />

        {/* Bottom ticket half */}
        <div
          className={cn(
            "relative w-full overflow-clip p-6 transition-colors duration-300 ease-out motion-reduce:transition-none",
            isIndigoStub
              ? "bg-twilight-indigo"
              : isBlushCard
                ? "bg-blush-dawn"
                : "bg-white",
          )}
        >
          {isIndigoStub && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <Image
                src="/images/qa/ticket-stub-coral.png"
                alt=""
                fill
                sizes="354px"
                className="object-cover opacity-30"
              />
            </div>
          )}
          <div
            key={`bottom-${queue.state}`}
            className={cn(
              "relative z-10 flex w-full flex-col items-center justify-center animate-[qa-content-fade-up_320ms_cubic-bezier(0.22,1,0.36,1)_50ms_both] motion-reduce:animate-none",
              isBlushCard || queue.state === "expired"
                ? "gap-6"
                : queue.state === "waiting"
                  ? "gap-8"
                  : "",
            )}
          >
            {(queue.state === "not_joined" || queue.state === "checked_in") && (
              <QueueStatus
                currentQueueNo={queue.currentQueueNo}
                waitingCount={queue.waitingCount}
                size="lg"
                variant={isIndigoStub ? "dark" : "light"}
              />
            )}

            {queue.state === "waiting" && (
              <>
                <QueueStatus
                  currentQueueNo={queue.currentQueueNo}
                  waitingCount={queue.waitingCount}
                  size="sm"
                />
                <QaPixelButton
                  color="blue"
                  size="md"
                  disabled={queue.canCancel === false || isCancelling}
                  onClick={onRequestCancel}
                >
                  ยกเลิกคิว (Cancel Queue)
                </QaPixelButton>
              </>
            )}

            {(queue.state === "called" || queue.state === "skipped") && (
              <>
                <div className="flex items-center justify-center gap-2">
                  <Image
                    src="/images/qa/map-pin.svg"
                    alt=""
                    width={24}
                    height={24}
                    unoptimized
                    loading="eager"
                    className="block shrink-0"
                  />
                  <p className="text-[16px] font-bold leading-[1.6] text-deep-ocean">
                    มาแสดงตัวที่ <span className="text-lotus-pink">{queue.venueName}</span>
                  </p>
                </div>

                <div className="relative aspect-[501/399] w-full overflow-hidden">
                  <Image
                    src={queue.venueImageSrc}
                    alt={`สถานที่จัดกิจกรรม Q&A ${queue.venueName}`}
                    width={501}
                    height={399}
                    unoptimized
                    loading="eager"
                    className="block h-full w-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] motion-reduce:transition-none"
                  />
                </div>

                <QaPixelLinkButton href="/event-map" color="white" size="md">
                  <Image
                    src="/images/qa/map-icon.svg"
                    alt=""
                    width={16}
                    height={16}
                    unoptimized
                    loading="eager"
                    className="block shrink-0"
                  />
                  <span>ดูแผนที่ไปหน้างาน</span>
                </QaPixelLinkButton>
              </>
            )}

            {queue.state === "expired" && (
              <>
                <QueueStatus
                  currentQueueNo={queue.currentQueueNo}
                  waitingCount={queue.waitingCount}
                  size="lg"
                />
                <div className="flex w-full flex-col items-center gap-4">
                  <QaPixelButton
                    color="pink"
                    size="md"
                    disabled={isJoinDisabled || isJoining}
                    onClick={onJoinQueue}
                  >
                    {isJoining ? "กำลังเข้าคิว..." : rejoinButtonLabel}
                  </QaPixelButton>
                  <p className="w-full text-center text-[12px] font-bold leading-[1.6] text-deep-ocean">
                    เมื่อถึงคิวแล้ว ต้องมาแสดงตัวที่หน้างานภายใน{" "}
                    <span className="text-azure-blue">{graceMinutes} นาที</span>
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <JoinedQueueModal
        open={isJoinedModalOpen}
        onOpenChange={onJoinedModalOpenChange}
      />

      <CancelQueueModal
        open={isCancelModalOpen}
        onOpenChange={onCancelModalOpenChange}
        onConfirmCancel={onConfirmCancel}
        isPending={isCancelling}
      />
    </>
  );
}

export interface QaRegisterCardProps {
  initialState?: QaQueueState;
}

/**
 * Local/preview Q&A card driven by preset state (used for Suspense fallback and
 * `?state=<QaQueueState>` Figma state previews).
 */
export function QaRegisterCard({ initialState = "not_joined" }: QaRegisterCardProps) {
  const [queue, setQueue] = useState<QaQueueData>(() =>
    getPresetQueueData(initialState),
  );
  const [isJoinedModalOpen, setIsJoinedModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const transitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (queue.state !== "called" && queue.state !== "skipped") {
      return;
    }

    const timerId = window.setInterval(() => {
      setQueue((prev) => {
        if (prev.state !== "called" && prev.state !== "skipped") {
          return prev;
        }
        if (prev.remainingSeconds <= 1) {
          return {
            ...prev,
            state: "expired",
            remainingSeconds: 0,
          };
        }
        return {
          ...prev,
          remainingSeconds: prev.remainingSeconds - 1,
        };
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [queue.state]);

  function handleJoinQueue() {
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }

    setQueue((prev) => {
      const baseQueueNo = prev.currentQueueNo ?? 0;
      return {
        ...prev,
        state: "waiting",
        currentQueueNo: baseQueueNo,
        userQueueNo: baseQueueNo + 2,
        queuesAhead: 2,
        waitingCount: (prev.waitingCount ?? 0) + 1,
        remainingSeconds: 180,
        canCancel: true,
      };
    });
    setIsJoinedModalOpen(true);
  }

  function handleConfirmCancel() {
    setIsCancelModalOpen(false);

    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }

    transitionTimerRef.current = window.setTimeout(() => {
      setQueue((prev) => ({
        ...prev,
        state: "not_joined",
        userQueueNo: null,
        waitingCount: Math.max(0, (prev.waitingCount ?? 1) - 1),
      }));
      transitionTimerRef.current = null;
    }, 120);
  }

  return (
    <QaRegisterCardView
      queue={queue}
      isJoinedModalOpen={isJoinedModalOpen}
      onJoinedModalOpenChange={setIsJoinedModalOpen}
      isCancelModalOpen={isCancelModalOpen}
      onCancelModalOpenChange={setIsCancelModalOpen}
      onJoinQueue={handleJoinQueue}
      onRequestCancel={() => setIsCancelModalOpen(true)}
      onConfirmCancel={handleConfirmCancel}
    />
  );
}

/**
 * Live Q&A card connected to `/api/qa/*` REST endpoints and real-time SSE
 * (`GET /api/qa/tickets/me/stream`).
 */
export function LiveQaRegisterCard() {
  const queryClient = useQueryClient();
  const [isJoinedModalOpen, setIsJoinedModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  const { data: currentUser, isLoading: isAuthLoading } = useCurrentUser();
  const isAuthenticated = Boolean(currentUser);

  const { data: sessions, isLoading: isSessionsLoading } = useQaSessions();
  const { data: myTicketResponse } = useMyQaTicket(isAuthenticated);
  const { clockOffsetMs } = useMyQaTicketStream(isAuthenticated);

  const joinMutation = useJoinQaSession();
  const cancelMutation = useCancelQaTicket();

  const ticket = myTicketResponse?.qa_ticket ?? null;
  const activeSession = selectActiveSession(sessions, ticket);
  const hasActiveTicket = isAuthenticated && Boolean(ticket && ticket.display_status !== "cancelled");

  usePublicQaSessionStream(activeSession?.id ?? null, !hasActiveTicket);

  const isCountdownActive =
    ticket?.display_status === "called" && Boolean(ticket.call_expires_at);

  const handleCountdownExpire = useCallback(() => {
    void queryClient.invalidateQueries({ queryKey: QA_MY_TICKET_QUERY_KEY });
  }, [queryClient]);

  const remainingSeconds = useQaCountdown(
    ticket?.call_expires_at ?? null,
    isCountdownActive,
    clockOffsetMs,
    handleCountdownExpire,
  );

  const queue = mapTicketToQueueData(ticket, activeSession, remainingSeconds);

  const isQueueClosed = !isSessionsLoading && (!activeSession || !activeSession.queue_is_open);

  function handleJoinQueue() {
    if (isAuthLoading) {
      return;
    }

    if (!isAuthenticated) {
      toast.info("กรุณาเข้าสู่ระบบก่อนเข้าคิว Q&A");
      return;
    }

    if (!activeSession) {
      toast.error("ยังไม่มีรอบ Q&A ที่เปิดให้บริการในขณะนี้");
      return;
    }

    if (!activeSession.queue_is_open) {
      toast.error("ระบบปิดรับคิว Q&A ชั่วคราว กรุณารอเปิดรับคิว");
      return;
    }

    joinMutation.mutate(activeSession.id, {
      onSuccess: () => {
        setIsJoinedModalOpen(true);
      },
      onError: (error) => {
        toast.error(error.message || "ไม่สามารถเข้าคิว Q&A ได้ กรุณาลองใหม่อีกครั้ง");
      },
    });
  }

  function handleConfirmCancel() {
    if (!ticket) {
      setIsCancelModalOpen(false);
      return;
    }

    cancelMutation.mutate(ticket.ticket_id, {
      onSuccess: () => {
        setIsCancelModalOpen(false);
        toast.success("ยกเลิกคิวเรียบร้อยแล้ว");
      },
      onError: (error) => {
        toast.error(error.message || "ไม่สามารถยกเลิกคิวได้ กรุณาลองใหม่อีกครั้ง");
      },
    });
  }

  const isUnauthenticated = !isAuthLoading && !isAuthenticated;

  const joinButtonLabel =
    isAuthLoading || isSessionsLoading
      ? "กำลังโหลด..."
      : isUnauthenticated
        ? "เข้าสู่ระบบก่อนเข้าคิว"
        : isQueueClosed
          ? "ปิดรับคิวชั่วคราว"
          : "เข้าคิว (Join Queue)";

  const rejoinButtonLabel = isUnauthenticated
    ? "เข้าสู่ระบบก่อนเข้าคิว"
    : isQueueClosed
      ? "ปิดรับคิวชั่วคราว"
      : "เข้าคิวใหม่ (Join Queue)";

  return (
    <QaRegisterCardView
      queue={queue}
      isJoinDisabled={isAuthLoading || isUnauthenticated || isSessionsLoading || isQueueClosed}
      isJoining={joinMutation.isPending}
      joinButtonLabel={joinButtonLabel}
      rejoinButtonLabel={rejoinButtonLabel}
      showLoginPrompt={isUnauthenticated}
      isCancelling={cancelMutation.isPending}
      isJoinedModalOpen={isJoinedModalOpen}
      onJoinedModalOpenChange={setIsJoinedModalOpen}
      isCancelModalOpen={isCancelModalOpen}
      onCancelModalOpenChange={setIsCancelModalOpen}
      onJoinQueue={handleJoinQueue}
      onRequestCancel={() => setIsCancelModalOpen(true)}
      onConfirmCancel={handleConfirmCancel}
    />
  );
}

/**
 * Route-aware wrapper: renders the live backend-connected Q&A card by default,
 * and still supports `?state=<QaQueueState>` for direct Figma state previews.
 */
export function QaRegisterCardWithParams() {
  const searchParams = useSearchParams();
  const rawState = searchParams.get("state");

  if (isQaQueueState(rawState)) {
    return <QaRegisterCard key={rawState} initialState={rawState} />;
  }

  return <LiveQaRegisterCard />;
}
