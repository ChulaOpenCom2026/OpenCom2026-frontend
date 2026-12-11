import Image from "next/image";
import { QaPixelButton, QaPixelLinkButton } from "@/features/qa/components/pixel-button";
import { QaCountdownRing } from "@/features/qa/components/qa-countdown-ring";
import { cn } from "@/lib/utils";
import { formatTicketQueueNumber, type TicketQaDisplayData } from "../types";

interface DarkQueueStatsProps {
  currentQueueNo: number | null;
  waitingCount: number | null;
  size?: "lg" | "sm";
}

function DarkQueueStats({
  currentQueueNo,
  waitingCount,
  size = "lg",
}: DarkQueueStatsProps) {
  const isCompact = size === "sm";

  return (
    <div className="flex items-center justify-center gap-12 text-center">
      <div className="flex shrink-0 flex-col items-center gap-1">
        <p
          className={cn(
            "font-bold text-white",
            isCompact
              ? "text-[16px] leading-[1.6]"
              : "text-[24px] leading-[1.2] tracking-[0.24px]",
          )}
        >
          กำลังเรียกคิว
        </p>
        <p
          key={currentQueueNo ?? "none"}
          className={cn(
            "animate-[landing-digit-tick_260ms_cubic-bezier(0.22,1,0.36,1)] font-display font-bold leading-[1.2] text-moonlit-lavender tabular-nums motion-reduce:animate-none",
            isCompact
              ? "text-[40px] tracking-[0.6px]"
              : "text-[48px] tracking-[0.96px]",
          )}
        >
          {formatTicketQueueNumber(currentQueueNo)}
        </p>
      </div>

      <div className="flex shrink-0 flex-col items-center gap-1">
        <p
          className={cn(
            "font-light leading-[1.6] text-white",
            isCompact ? "text-[14px]" : "text-[16px]",
          )}
        >
          มีคิวรออยู่อีก
        </p>
        <p
          key={waitingCount ?? "none"}
          className={cn(
            "animate-[landing-digit-tick_260ms_cubic-bezier(0.22,1,0.36,1)] font-bold text-dreamy-sky tabular-nums motion-reduce:animate-none",
            isCompact
              ? "text-[16px] leading-[1.6]"
              : "text-[20px] leading-[1.2] tracking-[0.1px]",
          )}
        >
          {waitingCount === null ? "- คิว" : `${waitingCount} คิว`}
        </p>
      </div>
    </div>
  );
}

function MyTicketQaDivider({ tone }: { tone: "white" | "blush" }) {
  const topNotch =
    tone === "blush" ? "/images/qa/notch-blush-top.svg" : "/images/qa/notch-white-top.svg";

  return (
    <div
      aria-hidden="true"
      className="relative flex w-full shrink-0 flex-col items-center justify-center"
    >
      <Image
        src={topNotch}
        alt=""
        width={354}
        height={8}
        unoptimized
        loading="eager"
        className="block h-[8px] w-full shrink-0"
      />
      <div className="pointer-events-none absolute top-1/2 left-1/2 z-10 w-[calc(100%-16px)] -translate-x-1/2 -translate-y-1/2">
        <Image
          src="/images/qa/ticket-divider-line.svg"
          alt=""
          width={338}
          height={4}
          unoptimized
          loading="eager"
          className="block h-[4px] w-full shrink-0"
        />
      </div>
      <Image
        src="/images/ticket/qa-notch-bottom.png"
        alt=""
        width={354}
        height={8}
        unoptimized
        loading="eager"
        className="block h-[8px] w-full shrink-0 -scale-y-100"
      />
    </div>
  );
}

export interface TicketQueueStatusProps {
  data: TicketQaDisplayData;
  onCancelClick?: () => void;
  onRejoinClick?: () => void;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  isCancelling?: boolean;
  isJoining?: boolean;
}

/**
 * Q&A ticket card for My Ticket covering all 6 Figma states:
 * - waiting (611:13341)
 * - not_joined (611:13448)
 * - called (611:13872)
 * - skipped / pending (611:13900)
 * - expired (611:13928)
 * - checked_in (611:13958)
 */
export function TicketQueueStatus({
  data,
  onCancelClick,
  onRejoinClick,
  isLoading = false,
  isError = false,
  onRetry,
  isCancelling = false,
  isJoining = false,
}: TicketQueueStatusProps) {
  const isBlushCard = !isLoading && !isError && (data.state === "called" || data.state === "skipped");

  return (
    <div className="flex w-full flex-col items-center">
      {/* Top ticket half */}
      <div
        className={cn(
          "w-full overflow-clip rounded-t-[16px] p-6 transition-colors duration-300 ease-out motion-reduce:transition-none",
          isBlushCard ? "bg-blush-dawn" : "bg-white",
        )}
      >
        {isLoading ? (
          <div
            role="status"
            aria-label="กำลังโหลดข้อมูลคิว Q&A"
            className="flex w-full flex-col items-center gap-4 py-2 text-center"
          >
            <div className="h-7 w-36 animate-pulse rounded bg-dreamy-sky/40" />
            <div className="h-[72px] w-32 animate-pulse rounded bg-lotus-pink/25" />
            <div className="h-7 w-44 animate-pulse rounded bg-dreamy-sky/35" />
          </div>
        ) : isError ? (
          <div className="flex w-full flex-col items-center gap-4 py-4 text-center">
            <p className="text-[20px] leading-[1.2] font-bold text-deep-ocean">
              โหลดข้อมูลคิว Q&amp;A ไม่สำเร็จ
            </p>
            <p className="text-[14px] leading-[1.6] font-light text-twilight-indigo">
              กรุณาตรวจสอบการเชื่อมต่ออินเทอร์เน็ตแล้วลองใหม่อีกครั้ง
            </p>
            {onRetry ? (
              <QaPixelButton color="blue" size="sm" onClick={onRetry}>
                ลองใหม่อีกครั้ง
              </QaPixelButton>
            ) : null}
          </div>
        ) : (
          <div
            key={`top-${data.state}`}
            className={cn(
              "flex w-full flex-col items-center text-center animate-[qa-card-enter_320ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none",
              isBlushCard ? "gap-2" : "gap-4",
            )}
          >
            {data.state === "waiting" && (
              <>
                <div className="flex flex-col items-center gap-1 leading-[1.2]">
                  <p className="text-[24px] font-bold tracking-[0.24px] text-deep-ocean">
                    บัตรคิวของคุณ
                  </p>
                  <p className="animate-[qa-number-pop_380ms_cubic-bezier(0.22,1,0.36,1)_60ms_both] font-display text-[72px] font-bold leading-[1.2] tracking-[2.88px] text-lotus-pink tabular-nums motion-reduce:animate-none">
                    {formatTicketQueueNumber(data.userQueueNo)}
                  </p>
                </div>
                <p className="animate-[qa-content-fade-up_300ms_cubic-bezier(0.22,1,0.36,1)_100ms_both] text-deep-ocean motion-reduce:animate-none">
                  <span className="text-[16px] font-light leading-[1.6]">รออีก</span>{" "}
                  <span className="text-[24px] font-bold leading-[1.2] tracking-[0.24px] text-azure-blue tabular-nums">
                    {data.queuesAhead} คิว
                  </span>
                </p>
              </>
            )}

            {data.state === "not_joined" && (
              <>
                <div className="flex flex-col items-center gap-1 leading-[1.2]">
                  <p className="text-[24px] font-bold tracking-[0.24px] text-deep-ocean">
                    บัตรคิวของคุณ
                  </p>
                  <p className="font-display text-[72px] font-bold leading-[1.2] tracking-[2.88px] text-lotus-pink">
                    -
                  </p>
                </div>
                <p className="text-[24px] font-bold leading-[1.2] tracking-[0.24px] text-azure-blue">
                  คุณยังไม่ได้ลงทะเบียน
                </p>
              </>
            )}

            {(data.state === "called" || data.state === "skipped") && (
              <>
                <div className="flex flex-col items-center text-deep-ocean">
                  <p
                    className={cn(
                      "font-bold leading-[1.2]",
                      data.state === "called"
                        ? "text-[32px] tracking-[0.48px]"
                        : "text-[24px] tracking-[0.24px]",
                    )}
                  >
                    {data.state === "called"
                      ? "ถึงคิวของคุณแล้ว!"
                      : "ถูกข้ามคิวแล้ว แต่ยังไปทันนะ!"}
                  </p>
                  <p className="leading-[1.6]">
                    <span className="text-[16px] font-light">บัตรคิว</span>{" "}
                    <span className="text-[20px] font-bold leading-[1.2] tracking-[0.1px] text-lotus-pink tabular-nums">
                      {formatTicketQueueNumber(data.userQueueNo)}
                    </span>
                  </p>
                </div>
                <QaCountdownRing
                  remainingSeconds={data.remainingSeconds}
                  totalSeconds={data.totalGraceSeconds}
                  variant={data.state}
                />
              </>
            )}

            {data.state === "expired" && (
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
                  <p className="text-[32px] font-bold leading-[1.2] tracking-[0.48px]">
                    หมดเวลาแล้ว
                  </p>
                  <p className="text-[16px] leading-[1.6]">
                    <span className="font-light">บัตรคิว</span>{" "}
                    <span className="font-bold text-lotus-pink tabular-nums">
                      {formatTicketQueueNumber(data.userQueueNo)}
                    </span>{" "}
                    <span className="font-light">ถูกตัดสิทธิ์</span>
                  </p>
                </div>
                <p className="w-full font-display text-[48px] font-bold leading-[1.2] tracking-[0.96px] text-dreamy-sky tabular-nums">
                  00:00
                </p>
              </>
            )}

            {data.state === "checked_in" && (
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
                  <p className="text-[32px] font-bold leading-[1.2] tracking-[0.48px]">
                    เข้าร่วมสำเร็จ
                  </p>
                  <p className="text-[16px] leading-[1.6]">
                    <span className="font-light">บัตรคิว</span>{" "}
                    <span className="font-bold text-lotus-pink tabular-nums">
                      {formatTicketQueueNumber(data.userQueueNo)}
                    </span>
                  </p>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* Perforated ticket divider */}
      <MyTicketQaDivider tone={isBlushCard ? "blush" : "white"} />

      {/* Bottom dark-underwater ticket half */}
      <div className="relative w-full overflow-clip p-6">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-twilight-indigo" />
          <Image
            src="/images/ticket/qa-status-bg.png"
            alt=""
            fill
            unoptimized
            className="object-cover opacity-30"
          />
        </div>

        {isLoading ? (
          <div className="relative z-10 flex w-full items-center justify-center gap-12 py-2">
            <div className="flex flex-col items-center gap-2">
              <div className="h-5 w-24 animate-pulse rounded bg-white/20" />
              <div className="h-12 w-20 animate-pulse rounded bg-moonlit-lavender/35" />
            </div>
            <div className="flex flex-col items-center gap-2">
              <div className="h-4 w-20 animate-pulse rounded bg-white/20" />
              <div className="h-6 w-14 animate-pulse rounded bg-dreamy-sky/35" />
            </div>
          </div>
        ) : isError ? (
          <div className="relative z-10 flex w-full items-center justify-center py-2">
            <DarkQueueStats currentQueueNo={null} waitingCount={null} size="lg" />
          </div>
        ) : (
          <div
            key={`bottom-${data.state}`}
            className={cn(
              "relative z-10 flex w-full flex-col items-center justify-center animate-[qa-content-fade-up_320ms_cubic-bezier(0.22,1,0.36,1)_50ms_both] motion-reduce:animate-none",
              data.state === "waiting"
                ? "gap-8"
                : data.state === "expired"
                  ? "gap-6"
                  : isBlushCard
                    ? "gap-4"
                    : "",
            )}
          >
            {data.state === "waiting" && (
              <>
                <DarkQueueStats
                  currentQueueNo={data.currentQueueNo}
                  waitingCount={data.waitingCount}
                  size="sm"
                />
                <QaPixelButton
                  color="blue"
                  size="sm"
                  disabled={!data.canCancel || isCancelling}
                  onClick={onCancelClick}
                >
                  ยกเลิกคิว (Cancel Queue)
                </QaPixelButton>
              </>
            )}

            {(data.state === "not_joined" || data.state === "checked_in") && (
              <DarkQueueStats
                currentQueueNo={data.currentQueueNo}
                waitingCount={data.waitingCount}
                size="lg"
              />
            )}

            {(data.state === "called" || data.state === "skipped") && (
              <>
                <div className="flex w-full flex-col items-center gap-2">
                  <div className="flex items-center justify-center gap-2">
                    <Image
                      src="/images/ticket/location-pin-white.svg"
                      alt=""
                      width={24}
                      height={24}
                      unoptimized
                      loading="eager"
                      className="block shrink-0"
                    />
                    <p className="text-[16px] leading-[1.6] font-bold text-white">
                      มาแสดงตัวที่ <span className="text-lotus-pink">{data.venueName}</span>
                    </p>
                  </div>

                  <div className="relative aspect-video w-full overflow-hidden">
                    <Image
                      src={data.venueImageSrc}
                      alt={`สถานที่จัดกิจกรรม Q&A ${data.venueName}`}
                      width={3840}
                      height={2160}
                      unoptimized
                      loading="eager"
                      className="block h-full w-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03] motion-reduce:transition-none"
                    />
                  </div>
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

            {data.state === "expired" && (
              <>
                <DarkQueueStats
                  currentQueueNo={data.currentQueueNo}
                  waitingCount={data.waitingCount}
                  size="lg"
                />
                <div className="flex w-full flex-col items-center gap-4">
                  <QaPixelButton
                    color="pink"
                    size="md"
                    disabled={!data.canRejoin || isJoining}
                    onClick={onRejoinClick}
                  >
                    {isJoining ? "กำลังเข้าคิว..." : "เข้าคิวใหม่ (Join Queue)"}
                  </QaPixelButton>
                  <div className="flex w-full items-center justify-center gap-2">
                    <Image
                      src="/images/ticket/notice-clock.svg"
                      alt=""
                      width={16}
                      height={16}
                      unoptimized
                      loading="eager"
                      className="block shrink-0"
                    />
                    <p className="text-center text-[12px] leading-[1.6] font-bold text-blush-dawn">
                      เมื่อถึงคิวแล้ว ต้องมาแสดงตัวที่หน้างานภายใน{" "}
                      <span className="text-lotus-pink">3 นาที</span>
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
