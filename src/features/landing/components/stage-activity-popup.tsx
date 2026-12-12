"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { BellRing, Radio } from "lucide-react";
import Image from "next/image";
import { useSyncExternalStore } from "react";
import { QaPixelButton } from "@/features/qa/components/pixel-button";
import {
  MODAL_BACKDROP_CLASS,
  MODAL_VIEWPORT_CLASS,
  MODAL_WINDOW_CLASS,
} from "@/features/qa/components/qa-modals";
import { cn } from "@/lib/utils";
import {
  formatStageCountdown,
  getStageMinutesRemaining,
  STAGE_VENUE,
  type StageAccent,
} from "../stage-schedule";
import { useActiveStageNotification } from "../use-stage-clock";

const DISMISSED_STORAGE_KEY = "opencom2026:dismissed-stage-notis";
const EMPTY_DISMISSED_SET: ReadonlySet<string> = new Set();

const dismissedListeners = new Set<() => void>();
let cachedDismissedSet: ReadonlySet<string> | null = null;

function loadDismissedFromStorage(): ReadonlySet<string> {
  if (typeof window === "undefined") {
    return EMPTY_DISMISSED_SET;
  }
  try {
    const raw = window.sessionStorage.getItem(DISMISSED_STORAGE_KEY);
    if (!raw) return EMPTY_DISMISSED_SET;
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((item): item is string => typeof item === "string"));
    }
  } catch {
    // Ignore storage read errors (e.g. private browsing restrictions)
  }
  return EMPTY_DISMISSED_SET;
}

function subscribeDismissed(onChange: () => void) {
  dismissedListeners.add(onChange);
  return () => {
    dismissedListeners.delete(onChange);
  };
}

function getDismissedSnapshot(): ReadonlySet<string> {
  if (cachedDismissedSet === null) {
    cachedDismissedSet = loadDismissedFromStorage();
  }
  return cachedDismissedSet;
}

function getDismissedServerSnapshot(): ReadonlySet<string> {
  return EMPTY_DISMISSED_SET;
}

function dismissStageNotification(key: string) {
  const current = getDismissedSnapshot();
  if (current.has(key)) return;

  const next = new Set(current);
  next.add(key);
  cachedDismissedSet = next;

  try {
    window.sessionStorage.setItem(DISMISSED_STORAGE_KEY, JSON.stringify([...next]));
  } catch {
    // Ignore storage write errors
  }

  dismissedListeners.forEach((listener) => listener());
}

const SESSION_CARD_HEADER_STYLE: Record<StageAccent, string> = {
  pink: "bg-blush-dawn border-b-2 border-lotus-pink/50",
  sky: "bg-dreamy-sky/45 border-b-2 border-morning-blue/40",
  lavender: "bg-moonlit-lavender/30 border-b-2 border-moonlit-lavender/60",
};

const SESSION_CARD_BORDER_STYLE: Record<StageAccent, string> = {
  pink: "border-lotus-pink",
  sky: "border-morning-blue",
  lavender: "border-moonlit-lavender",
};

const SESSION_NUMBER_STYLE: Record<StageAccent, string> = {
  pink: "text-deep-coral",
  sky: "text-sapphire-blue",
  lavender: "text-twilight-indigo",
};

export interface StageActivityPopupProps {
  /** Called when the user clicks "ดูรายละเอียด" so the parent can scroll to and focus the session. */
  onViewDetails?: (sessionId: string) => void;
}

/**
 * Automatic notification popup on the main page for Stage Activity:
 * - Appears 10 minutes before each Stage session starts ("upcoming" phase) with a live countdown.
 * - Appears again when the Stage session starts and remains active during its time window ("live" phase).
 */
export function StageActivityPopup({ onViewDetails }: StageActivityPopupProps) {
  const activeNotification = useActiveStageNotification();
  const dismissedKeys = useSyncExternalStore(
    subscribeDismissed,
    getDismissedSnapshot,
    getDismissedServerSnapshot
  );

  const open = activeNotification !== null && !dismissedKeys.has(activeNotification.key);

  if (!activeNotification) {
    return null;
  }

  const { key, phase, session, msUntilStart } = activeNotification;
  const isLive = phase === "live";
  const minutesRemaining = getStageMinutesRemaining(msUntilStart);
  const countdownText = formatStageCountdown(msUntilStart);

  function handleDismiss() {
    dismissStageNotification(key);
  }

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      handleDismiss();
    }
  }

  function handleViewDetails() {
    handleDismiss();
    onViewDetails?.(session.id);
  }

  return (
    <DialogPrimitive.Root open={open} onOpenChange={handleOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className={MODAL_BACKDROP_CLASS} />
        <DialogPrimitive.Viewport className={MODAL_VIEWPORT_CLASS}>
          <DialogPrimitive.Popup
            className={cn(MODAL_WINDOW_CLASS, "max-h-[calc(100dvh-2.5rem)]")}
          >
            {/* Modal Title Bar */}
            <div className="flex w-full items-center justify-between gap-2">
              <DialogPrimitive.Title className="font-display text-[28px] leading-[1.2] font-bold tracking-[0.42px] text-white">
                {isLive ? "Stage Live Now" : "Stage Reminder"}
              </DialogPrimitive.Title>
              <DialogPrimitive.Close
                aria-label="ปิดหน้าต่างแจ้งเตือน"
                className="flex size-8 shrink-0 cursor-pointer items-center justify-center transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:rotate-90 hover:opacity-85 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
              >
                <Image
                  src="/images/qa/modal-close.svg"
                  alt=""
                  width={32}
                  height={32}
                  unoptimized
                  className="block shrink-0"
                />
              </DialogPrimitive.Close>
            </div>

            {/* Inner Content Panel */}
            <div className="flex w-full flex-col gap-4 overflow-y-auto bg-white p-4">
              {/* Status Alert Strip */}
              <div
                className={cn(
                  "flex w-full flex-col gap-1.5 border-2 px-3 py-2.5",
                  isLive
                    ? "border-lotus-pink bg-blush-dawn"
                    : "border-morning-blue bg-dreamy-sky/35"
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 text-[14px] leading-[1.3] font-bold",
                      isLive ? "text-deep-coral" : "text-deep-ocean"
                    )}
                  >
                    {isLive ? (
                      <>
                        <span className="relative flex size-2.5 shrink-0" aria-hidden="true">
                          <span className="absolute inline-flex size-full animate-ping rounded-full bg-deep-coral opacity-75 motion-reduce:hidden" />
                          <span className="relative inline-flex size-2.5 rounded-full bg-deep-coral" />
                        </span>
                        <Radio className="size-4 shrink-0" aria-hidden="true" />
                        <span>กำลังจัดกิจกรรมอยู่ตอนนี้</span>
                      </>
                    ) : (
                      <>
                        <BellRing
                          className="size-4 shrink-0 animate-[qa-icon-wobble_500ms_ease-out_120ms_both] text-sapphire-blue motion-reduce:animate-none"
                          aria-hidden="true"
                        />
                        <span>กำลังจะเริ่มในอีก {minutesRemaining} นาที</span>
                      </>
                    )}
                  </span>

                  {isLive ? (
                    <span className="shrink-0 bg-deep-coral px-2 py-0.5 font-mono text-[11px] leading-[1.3] font-bold tracking-[0.08em] text-white uppercase">
                      LIVE
                    </span>
                  ) : (
                    <span className="shrink-0 bg-deep-ocean px-2 py-0.5 font-mono text-[12px] leading-[1.3] font-bold text-white tabular-nums">
                      {countdownText}
                    </span>
                  )}
                </div>

                <DialogPrimitive.Description className="text-[13px] leading-[1.5] font-medium text-twilight-indigo">
                  {isLive
                    ? "ถึงช่วงเวลา Stage Activity แล้ว แวะมาฟังกันที่เวทีได้เลย!"
                    : "กำลังจะมีกิจกรรม Stage รอบนี้ เตรียมตัวไปที่เวทีได้เลย!"}
                </DialogPrimitive.Description>
              </div>

              {/* Stage Session Info Card */}
              <div
                className={cn(
                  "flex w-full flex-col overflow-hidden border-2 bg-white",
                  SESSION_CARD_BORDER_STYLE[session.accent]
                )}
              >
                <div
                  className={cn(
                    "flex w-full items-center justify-between gap-2 px-3 py-1.5",
                    SESSION_CARD_HEADER_STYLE[session.accent]
                  )}
                >
                  <time
                    dateTime={session.dateTimeStart}
                    className="flex items-center gap-1.5 font-mono text-[13px] leading-[1.4] font-bold text-deep-ocean tabular-nums"
                  >
                    <Image
                      src="/images/workshop/clock.svg"
                      alt=""
                      width={15}
                      height={15}
                      unoptimized
                      className="block shrink-0"
                    />
                    <span>{session.timeRange}</span>
                  </time>
                  <span
                    className={cn(
                      "font-mono text-[11px] leading-[1.4] font-bold tracking-[0.08em] uppercase",
                      SESSION_NUMBER_STYLE[session.accent]
                    )}
                  >
                    {session.sessionNumber}
                  </span>
                </div>

                <div className="flex flex-col gap-2 px-3 py-2.5">
                  <p className="text-[17px] leading-[1.35] font-bold text-deep-ocean">
                    {session.title}
                  </p>
                  <p className="text-[13px] leading-[1.55] font-normal text-twilight-indigo">
                    {session.description}
                  </p>
                </div>

                <div className="flex items-center gap-2 bg-twilight-indigo px-3 py-2 text-white">
                  <Image
                    src="/images/lost-found/map-pin-white.svg"
                    alt=""
                    width={16}
                    height={16}
                    unoptimized
                    className="block shrink-0"
                  />
                  <span className="text-[13px] leading-[1.4] font-bold">{STAGE_VENUE}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex w-full items-center gap-3 pt-0.5">
                <QaPixelButton
                  color="white"
                  size="sm"
                  className="flex-1"
                  onClick={handleDismiss}
                >
                  {isLive ? "ปิด" : "รับทราบ"}
                </QaPixelButton>
                <QaPixelButton
                  color="pink"
                  size="sm"
                  className="flex-1"
                  onClick={handleViewDetails}
                >
                  ดูรายละเอียด
                </QaPixelButton>
              </div>
            </div>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
