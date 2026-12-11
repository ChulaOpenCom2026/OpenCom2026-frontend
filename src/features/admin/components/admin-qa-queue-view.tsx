"use client";

import Image from "next/image";
import { QaCountdownRing } from "@/features/qa/components/qa-countdown-ring";
import {
  QA_CHECKIN_WINDOW_SECONDS,
  formatCountdown,
  formatQueueNumber,
} from "@/features/qa/types";
import { AdminQaPixelButton } from "./admin-qa-controls";

export interface AdminSkippedQueueItem {
  ticketId: string;
  queueNo: number;
  remainingSeconds: number;
  totalSeconds: number;
}

export interface AdminLateQueueItem {
  ticketId: string;
  queueNo: number;
  arrivedAt: string;
}

export interface AdminQaQueueViewProps {
  currentQueueNo: number | null;
  currentRemainingSeconds: number;
  graceTotalSeconds: number;
  waitingCount: number;
  nextQueueNos: number[];
  skippedTickets: AdminSkippedQueueItem[];
  lateTickets: AdminLateQueueItem[];
  isJoinPending?: boolean;
  isSkipPending?: boolean;
  arrivingTicketId?: string | null;
  onJoinCurrent: () => void;
  onSkipOrCallNext: () => void;
  onMarkSkippedArrived: (ticketId: string, queueNo: number) => void;
  onFinishLate: (ticketId: string, queueNo: number) => void;
}

/**
 * Live queue control tab matching Figma:
 * - Desktop: [ADMIN] Q&A: Queue (758:5453)
 * - Mobile: compact single-column thumb-friendly layout adapted from [ADMIN] Q&A: Queue – Mobile (262:4390)
 */
export function AdminQaQueueView({
  currentQueueNo,
  currentRemainingSeconds,
  graceTotalSeconds = QA_CHECKIN_WINDOW_SECONDS,
  waitingCount,
  nextQueueNos,
  skippedTickets,
  lateTickets,
  isJoinPending = false,
  isSkipPending = false,
  arrivingTicketId = null,
  onJoinCurrent,
  onSkipOrCallNext,
  onMarkSkippedArrived,
  onFinishLate,
}: AdminQaQueueViewProps) {
  const isBusy = isJoinPending || isSkipPending;
  const hasCurrent = currentQueueNo !== null;
  const currentProgressRatio =
    hasCurrent && graceTotalSeconds > 0
      ? Math.min(1, Math.max(0, currentRemainingSeconds / graceTotalSeconds))
      : 0;
  const hasMoreWaitingDesktop = waitingCount > Math.min(5, nextQueueNos.length);
  const hasMoreWaitingMobile = waitingCount > Math.min(3, nextQueueNos.length);

  return (
    <div className="grid w-full grid-cols-1 items-stretch gap-5 sm:gap-6 lg:grid-cols-2">
      {/* Left column: Current Queue Card + Skipped Queue Panel (Figma 777:7457, 588px) */}
      <div className="flex w-full flex-col gap-5 sm:gap-6">
        {/* Current Queue Card (Figma 777:7458 / Mobile 262:4432) */}
        <section
          aria-label="กำลังเรียกคิว"
          className="flex w-full flex-col gap-6 overflow-clip rounded-[16px] border border-dreamy-sky/30 bg-twilight-indigo/20 px-5 py-6 backdrop-blur-[2px] sm:gap-8 sm:p-12"
        >
          {/* Mobile compact status + horizontal countdown bar (from Figma 262:4432) */}
          <div className="flex w-full items-center justify-between gap-4 sm:hidden">
            <div className="flex shrink-0 flex-col items-start leading-[1.2]">
              <p className="text-[18px] font-bold tracking-[0.1px] text-morning-blue">
                กำลังเรียกคิว
              </p>
              <p className="font-display text-[52px] font-bold leading-[1.08] tracking-[1.2px] text-lotus-pink tabular-nums">
                {hasCurrent ? formatQueueNumber(currentQueueNo) : "---"}
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <div className="flex flex-col items-end text-right">
                <p className="text-[13px] font-light leading-[1.4] text-dreamy-sky">
                  เหลือเวลาอีก
                </p>
                <p
                  className="bg-clip-text font-display text-[36px] font-bold leading-[1.1] tracking-[0.5px] text-transparent tabular-nums"
                  style={{
                    backgroundImage:
                      "linear-gradient(-89.89deg, var(--color-blush-dawn) 0%, var(--color-dreamy-sky) 55%, var(--color-morning-blue) 100%)",
                  }}
                >
                  {formatCountdown(hasCurrent ? currentRemainingSeconds : 0)}
                </p>
              </div>
              <div className="h-[5px] w-[108px] overflow-hidden rounded-full bg-deep-ocean/90">
                <div
                  className="h-full rounded-full transition-[width] duration-700 ease-linear motion-reduce:transition-none"
                  style={{
                    width: `${Math.round(currentProgressRatio * 100)}%`,
                    backgroundImage:
                      "linear-gradient(90deg, var(--color-sapphire-blue) 0%, var(--color-dreamy-sky) 100%)",
                  }}
                />
              </div>
            </div>
          </div>

          {/* Desktop status + circular countdown ring (Figma 777:7459) */}
          <div className="hidden w-full items-center justify-center gap-[137px] sm:flex">
            <div className="flex shrink-0 flex-col items-start gap-1 text-center leading-[1.2]">
              <p className="w-full text-[24px] font-bold tracking-[0.24px] text-morning-blue">
                กำลังเรียกคิว
              </p>
              <p className="w-full font-display text-[72px] font-bold tracking-[2.88px] text-lotus-pink tabular-nums">
                {hasCurrent ? formatQueueNumber(currentQueueNo) : "---"}
              </p>
            </div>

            <div className="shrink-0 rounded-full bg-blush-dawn">
              <QaCountdownRing
                remainingSeconds={hasCurrent ? currentRemainingSeconds : 0}
                totalSeconds={graceTotalSeconds}
                variant="called"
              />
            </div>
          </div>

          {/* Primary Queue Actions: side-by-side on both Mobile & Desktop (Figma 262:4443 / 777:7469) */}
          <div className="grid w-full grid-cols-2 items-center gap-4 sm:flex sm:gap-8">
            <AdminQaPixelButton
              variant="blue-lg"
              className="w-full sm:flex-1"
              disabled={!hasCurrent || isBusy}
              onClick={onJoinCurrent}
            >
              <Image
                src="/images/admin-qa/check.svg"
                alt=""
                width={20}
                height={20}
                unoptimized
                className="block size-[16px] shrink-0 sm:size-[20px]"
              />
              <span>{isJoinPending ? "กำลังบันทึก..." : "เข้า (Join)"}</span>
            </AdminQaPixelButton>

            <AdminQaPixelButton
              variant="pink-lg"
              className="w-full sm:flex-1"
              disabled={(!hasCurrent && waitingCount === 0) || isBusy}
              onClick={onSkipOrCallNext}
            >
              <span>
                {isSkipPending
                  ? hasCurrent
                    ? "กำลังข้าม..."
                    : "กำลังเรียก..."
                  : hasCurrent
                    ? "ข้าม (Skip)"
                    : "เรียกคิว (Next)"}
              </span>
              <Image
                src="/images/admin-qa/skip-next.svg"
                alt=""
                width={20}
                height={20}
                unoptimized
                className="block size-[16px] shrink-0 sm:size-[20px]"
              />
            </AdminQaPixelButton>
          </div>

          {/* Waiting Queue Preview (Figma 262:4446 / 777:7472) */}
          <div className="flex w-full items-end justify-between gap-3 sm:flex-wrap sm:justify-start sm:gap-6">
            <div className="flex shrink-0 flex-col items-start gap-0.5 sm:gap-1">
              <p className="text-[14px] font-light leading-[1.5] text-morning-blue sm:text-[16px] sm:leading-[1.6]">
                มีคิวรออยู่อีก
              </p>
              <p className="text-[18px] font-bold leading-[1.2] tracking-[0.1px] text-dreamy-sky tabular-nums sm:text-[20px]">
                {waitingCount} คิว
              </p>
            </div>

            {nextQueueNos.length > 0 && (
              <>
                {/* Mobile: up to 3 pills + ... (matches Figma 262:4450) */}
                <div className="flex flex-wrap items-center justify-end gap-1.5 sm:hidden">
                  {nextQueueNos.slice(0, 3).map((queueNo) => (
                    <span
                      key={queueNo}
                      className="inline-flex items-center justify-center rounded-full bg-sapphire-blue px-2.5 py-0.5 text-[14px] font-bold leading-[1.5] text-dreamy-sky tabular-nums"
                    >
                      {formatQueueNumber(queueNo)}
                    </span>
                  ))}
                  {hasMoreWaitingMobile && (
                    <span className="inline-flex items-center justify-center rounded-full bg-sapphire-blue px-2.5 py-0.5 text-[14px] font-bold leading-[1.5] text-dreamy-sky">
                      ...
                    </span>
                  )}
                </div>

                {/* Desktop: up to 5 pills + ... (matches Figma 777:7476) */}
                <div className="hidden flex-wrap items-center gap-2 sm:flex">
                  {nextQueueNos.slice(0, 5).map((queueNo) => (
                    <span
                      key={queueNo}
                      className="inline-flex items-center justify-center rounded-full bg-sapphire-blue px-2 text-[16px] font-bold leading-[1.6] text-dreamy-sky tabular-nums"
                    >
                      {formatQueueNumber(queueNo)}
                    </span>
                  ))}
                  {hasMoreWaitingDesktop && (
                    <span className="inline-flex items-center justify-center rounded-full bg-sapphire-blue px-2 text-[16px] font-bold leading-[1.6] text-dreamy-sky">
                      ...
                    </span>
                  )}
                </div>
              </>
            )}
          </div>
        </section>

        {/* Skipped Queue Panel (Figma 777:7489 / Mobile 262:4498) */}
        <section
          aria-label="คิวที่ถูกข้าม"
          className="flex w-full flex-col gap-4 overflow-clip rounded-[16px] border border-dreamy-sky/30 bg-twilight-indigo/20 p-5 backdrop-blur-[2px] sm:px-12 sm:py-6"
        >
          <h2 className="text-[18px] font-bold leading-[1.2] tracking-[0.1px] text-morning-blue sm:text-[20px]">
            คิวที่ถูกข้าม
          </h2>

          {skippedTickets.length === 0 ? (
            <p className="py-3 text-[14px] font-light leading-[1.6] text-dreamy-sky/75 sm:py-4 sm:text-[16px]">
              ไม่มีคิวที่ถูกข้ามในขณะนี้
            </p>
          ) : (
            <div className="flex w-full flex-col gap-3">
              {skippedTickets.map((item) => {
                const ratio =
                  item.totalSeconds > 0
                    ? Math.min(1, Math.max(0, item.remainingSeconds / item.totalSeconds))
                    : 0;
                const isArriving = arrivingTicketId === item.ticketId;

                return (
                  <div
                    key={item.ticketId}
                    className="flex w-full items-center justify-between gap-3 overflow-clip rounded-[8px] bg-twilight-indigo px-3 py-3 sm:gap-8 sm:py-4"
                  >
                    <p className="w-[58px] shrink-0 text-center text-[26px] font-bold leading-[1.2] tracking-[0.48px] text-moonlit-lavender tabular-nums sm:w-[97px] sm:text-[32px]">
                      {formatQueueNumber(item.queueNo)}
                    </p>

                    <div className="flex min-w-0 flex-1 items-center justify-end gap-3 sm:gap-12">
                      <div className="flex min-w-0 flex-1 flex-col gap-1 sm:max-w-[180px]">
                        <p className="text-[20px] font-bold leading-[1.2] tracking-[0.24px] text-lotus-pink tabular-nums sm:text-[24px]">
                          {formatCountdown(item.remainingSeconds)}
                        </p>
                        <div className="relative h-[4px] w-full overflow-hidden rounded-full bg-blush-dawn">
                          <div
                            className="h-full rounded-full bg-lotus-pink transition-[width] duration-700 ease-linear motion-reduce:transition-none"
                            style={{ width: `${Math.round(ratio * 100)}%` }}
                          />
                        </div>
                      </div>

                      <AdminQaPixelButton
                        variant="white-pink-sm"
                        disabled={isArriving}
                        onClick={() =>
                          onMarkSkippedArrived(item.ticketId, item.queueNo)
                        }
                      >
                        {isArriving ? "..." : "มาแล้ว"}
                      </AdminQaPixelButton>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Right column: Late Queue Panel (Figma 777:7509, 588px x min 698px on desktop) */}
      <section
        aria-label="คิวคนมาเลท"
        className="flex w-full flex-col gap-4 overflow-clip rounded-[16px] border border-dreamy-sky/30 bg-twilight-indigo/20 p-5 backdrop-blur-[2px] sm:gap-6 sm:p-12 lg:min-h-[698px]"
      >
        <div className="flex w-full flex-col gap-1.5 sm:gap-2">
          <h2 className="text-[18px] font-bold leading-[1.2] tracking-[0.1px] text-morning-blue sm:text-[20px]">
            คิวคนมาเลท
          </h2>
          <p className="text-[14px] font-light leading-[1.6] text-dreamy-sky sm:text-[15px]">
            เรียงตามลำดับที่กด “มาแล้ว” กด Finish เมื่อทำ Q&amp;A เสร็จ
            เพื่อเคลียร์ออกจากระบบ
          </p>
        </div>

        {lateTickets.length === 0 ? (
          <div className="flex min-h-[112px] flex-1 items-center justify-center rounded-[8px] border border-dashed border-dreamy-sky/25 p-5 text-center sm:p-6">
            <p className="text-[14px] font-light leading-[1.6] text-dreamy-sky/75 sm:text-[16px]">
              ยังไม่มีคิวคนมาเลทที่รอเข้า Q&amp;A
            </p>
          </div>
        ) : (
          <div className="flex w-full flex-col gap-3">
            {lateTickets.map((item, index) => (
              <div
                key={item.ticketId}
                className="flex w-full items-center justify-between overflow-clip rounded-[8px] bg-deep-ocean px-3.5 py-3 sm:p-4"
              >
                <div className="flex items-center gap-4 sm:gap-6">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-dreamy-sky text-[14px] font-bold leading-[1.6] text-dreamy-sky tabular-nums sm:size-8 sm:text-[16px]">
                    {index + 1}
                  </span>
                  <p className="text-[26px] font-bold leading-[1.2] tracking-[0.48px] text-moonlit-lavender tabular-nums sm:text-[32px]">
                    {formatQueueNumber(item.queueNo)}
                  </p>
                </div>

                <AdminQaPixelButton
                  variant="white-pink-sm"
                  onClick={() => onFinishLate(item.ticketId, item.queueNo)}
                >
                  Finish
                </AdminQaPixelButton>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
