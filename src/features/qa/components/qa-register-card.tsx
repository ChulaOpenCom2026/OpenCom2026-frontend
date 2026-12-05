"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import {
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

const DEFAULT_VENUE_NAME = "ลานเกียร์";
const DEFAULT_VENUE_IMAGE = "/images/qa/venue-gear-court.png";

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
        remainingSeconds: 180,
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
        venueName: DEFAULT_VENUE_NAME,
        venueImageSrc: DEFAULT_VENUE_IMAGE,
      };
    case "not_joined":
    default:
      return {
        state: "not_joined",
        currentQueueNo: 67,
        waitingCount: 18,
        userQueueNo: null,
        remainingSeconds: 180,
        venueName: DEFAULT_VENUE_NAME,
        venueImageSrc: DEFAULT_VENUE_IMAGE,
      };
  }
}

export interface QaRegisterCardProps {
  initialState?: QaQueueState;
}

export function QaRegisterCard({ initialState = "not_joined" }: QaRegisterCardProps) {
  const [queue, setQueue] = useState<QaQueueData>(() =>
    getPresetQueueData(initialState)
  );
  const [isJoinedModalOpen, setIsJoinedModalOpen] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const transitionTimerRef = useRef<number | null>(null);

  // Warm browser image cache for modal & state icons on mount
  useEffect(() => {
    for (const src of PRELOAD_QA_ASSETS) {
      const img = new window.Image();
      img.src = src;
    }

    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  // Live 3-minute countdown when called or skipped (still has time)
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
    // TODO: connect to POST /qa-sessions/{sessionId}/tickets when Q&A backend is ready
    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }

    setQueue((prev) => {
      const nextQueueNo = prev.currentQueueNo + 2;
      return {
        ...prev,
        state: "waiting",
        userQueueNo: nextQueueNo,
        waitingCount: prev.waitingCount + 1,
        remainingSeconds: 180,
      };
    });
    setIsJoinedModalOpen(true);
  }

  function handleConfirmCancel() {
    // TODO: connect to Q&A ticket cancellation endpoint when Q&A backend is ready
    setIsCancelModalOpen(false);

    if (transitionTimerRef.current !== null) {
      window.clearTimeout(transitionTimerRef.current);
    }

    // Let the cancel modal begin closing cleanly before morphing the ticket back to not_joined
    transitionTimerRef.current = window.setTimeout(() => {
      setQueue((prev) => ({
        ...prev,
        state: "not_joined",
        userQueueNo: null,
        waitingCount: Math.max(0, prev.waitingCount - 1),
      }));
      transitionTimerRef.current = null;
    }, 120);
  }

  const isBlushCard = queue.state === "called" || queue.state === "skipped";
  const userQueueNo = queue.userQueueNo ?? queue.currentQueueNo + 2;
  const queuesAhead = Math.max(0, userQueueNo - queue.currentQueueNo);

  return (
    <>
      <section
        aria-label="Q&A Session Queue"
        className="flex w-full max-w-[354px] flex-col items-center"
      >
        {/* Top ticket half */}
        <div
          className={cn(
            "w-full overflow-clip p-6 transition-colors duration-300 ease-out motion-reduce:transition-none",
            isBlushCard ? "bg-blush-dawn" : "bg-white"
          )}
        >
          <div
            key={`top-${queue.state}`}
            className={cn(
              "flex w-full flex-col items-center animate-[qa-card-enter_320ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none",
              queue.state === "not_joined" ? "gap-6" : "gap-4 text-center"
            )}
          >
            {queue.state === "not_joined" && (
              <>
                <div className="flex w-full flex-col items-center gap-2">
                  <div className="flex flex-col items-center gap-1">
                    <div
                      aria-hidden="true"
                      className="flex size-12 shrink-0 flex-col items-center justify-center bg-blush-dawn text-center text-[14px] font-bold leading-[1.6] text-deep-ocean"
                    >
                      <span>โลโก้</span>
                      <span>Q&amp;A</span>
                    </div>

                    <div className="flex flex-col items-center text-center text-deep-ocean">
                      <h1 className="font-display font-bold leading-[1.2] tracking-[0.1px]">
                        <span className="text-[32px] tracking-[0.48px]">Q&amp;A</span>{" "}
                        <span className="text-[24px] tracking-[0.24px]">Session</span>
                      </h1>
                      <p className="text-[16px] font-bold leading-[1.6]">
                        ถาม-ตอบตัวต่อตัวกับรุ่นพี่
                      </p>
                    </div>
                  </div>

                  <p className="w-full text-[14px] font-light leading-[1.6] text-deep-ocean">
                    มีข้อสงสัยเกี่ยวกับการเรียน การใช้ชีวิต หรือการเตรียมตัวสอบของวิศวะคอมไหม
                    สามารถกดเข้าคิวเพื่อมาพูดคุยกันได้เลย!
                  </p>
                </div>

                <div className="flex w-full flex-col items-center gap-4">
                  <QaPixelButton color="pink" size="md" onClick={handleJoinQueue}>
                    เข้าคิว (Join Queue)
                  </QaPixelButton>
                  <p className="w-full text-center text-[12px] font-bold leading-[1.6] text-deep-ocean">
                    เมื่อถึงคิวแล้ว ต้องมาแสดงตัวที่หน้างานภายใน{" "}
                    <span className="text-azure-blue">3 นาที</span>
                  </p>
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
        <TicketDivider tone={isBlushCard ? "blush" : "white"} />

        {/* Bottom ticket half */}
        <div
          className={cn(
            "w-full overflow-clip p-6 transition-colors duration-300 ease-out motion-reduce:transition-none",
            isBlushCard ? "bg-blush-dawn" : "bg-white"
          )}
        >
          <div
            key={`bottom-${queue.state}`}
            className={cn(
              "flex w-full flex-col items-center justify-center animate-[qa-content-fade-up_320ms_cubic-bezier(0.22,1,0.36,1)_50ms_both] motion-reduce:animate-none",
              isBlushCard || queue.state === "expired"
                ? "gap-6"
                : queue.state === "waiting"
                  ? "gap-8"
                  : ""
            )}
          >
            {(queue.state === "not_joined" || queue.state === "checked_in") && (
              <QueueStatus
                currentQueueNo={queue.currentQueueNo}
                waitingCount={queue.waitingCount}
                size="lg"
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
                  onClick={() => setIsCancelModalOpen(true)}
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
                    className="block h-full w-full object-cover"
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
                  <QaPixelButton color="pink" size="md" onClick={handleJoinQueue}>
                    เข้าคิวใหม่ (Join Queue)
                  </QaPixelButton>
                  <p className="w-full text-center text-[12px] font-bold leading-[1.6] text-deep-ocean">
                    เมื่อถึงคิวแล้ว ต้องมาแสดงตัวที่หน้างานภายใน{" "}
                    <span className="text-azure-blue">3 นาที</span>
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <JoinedQueueModal
        open={isJoinedModalOpen}
        onOpenChange={setIsJoinedModalOpen}
      />

      <CancelQueueModal
        open={isCancelModalOpen}
        onOpenChange={setIsCancelModalOpen}
        onConfirmCancel={handleConfirmCancel}
      />
    </>
  );
}

/**
 * Route-aware wrapper that optionally reads `?state=<QaQueueState>` so any queue
 * state from the Figma flow can be previewed directly while defaulting to `not_joined`.
 */
export function QaRegisterCardWithParams() {
  const searchParams = useSearchParams();
  const rawState = searchParams.get("state");
  const initialState: QaQueueState = isQaQueueState(rawState)
    ? rawState
    : "not_joined";

  return <QaRegisterCard key={initialState} initialState={initialState} />;
}
