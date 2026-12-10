import Image from "next/image";
import { formatTimeRange } from "@/features/workshop/utils";
import type { MyWorkshopTicket } from "../types";

// The Figma ticket is authored vertically and rotated -90° + flipped vertically,
// so the stub artwork, white notched stub, and tear line share this exact transform.
const ROTATED =
  "absolute top-1/2 left-1/2 block max-w-none -translate-x-1/2 -translate-y-1/2 -rotate-90 -scale-y-100";

export interface TicketInfoCardProps {
  ticket: MyWorkshopTicket | null;
  onCancel?: () => void;
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
  isCancelling?: boolean;
}

/**
 * Workshop ticket stub card for My Ticket (Figma 611:13177 joined & 611:13423 not joined).
 */
export function TicketInfoCard({
  ticket,
  onCancel,
  isLoading = false,
  isError = false,
  onRetry,
  isCancelling = false,
}: TicketInfoCardProps) {
  const isJoined = ticket !== null && ticket.status === "registered";
  const isCheckedIn = Boolean(ticket?.joined_at);
  const isSessionCancelled = Boolean(ticket?.session.is_cancelled);

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <div className="flex w-full justify-center max-[395px]:h-[147px] max-[365px]:h-[134px]">
        <div
          aria-label={isJoined ? "บัตร Workshop ที่ลงทะเบียนไว้" : "ยังไม่ได้ลงทะเบียน Workshop"}
          className="relative flex h-[160px] w-[354px] shrink-0 origin-top max-[395px]:scale-[0.92] max-[365px]:scale-[0.84]"
        >
          {/* Left illustrated underwater stub (208x160) */}
          <div className="relative h-[160px] w-[208px] shrink-0">
            <Image
              src="/images/ticket/workshop-stub-art.png"
              alt="OpenCom CU 2026 Workshop Ticket"
              width={160}
              height={208}
              priority
              unoptimized
              className={ROTATED}
            />
          </div>

        {/* Right white notched stub (146x160) */}
        <div className="relative flex h-[160px] w-[146px] shrink-0 flex-col px-2 py-3">
          <Image
            src="/images/workshop/ticket-stub-right.svg"
            alt=""
            width={160}
            height={146}
            unoptimized
            className={ROTATED}
          />

          {isLoading ? (
            <div
              role="status"
              aria-label="กำลังโหลดข้อมูล Workshop"
              className="relative z-10 flex flex-1 flex-col justify-between gap-2 py-1"
            >
              <div className="flex flex-col gap-1.5">
                <div className="h-4 w-full animate-pulse rounded bg-dreamy-sky/45" />
                <div className="h-3.5 w-3/4 animate-pulse rounded bg-dreamy-sky/35" />
                <div className="mt-1 h-3 w-2/3 animate-pulse rounded bg-dreamy-sky/30" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-dreamy-sky/30" />
              </div>
              <div className="mx-auto h-9 w-[calc(100%-8px)] animate-pulse rounded bg-lotus-pink/25" />
            </div>
          ) : isError ? (
            <div className="relative z-10 flex flex-1 flex-col items-center justify-center gap-2 text-center">
              <p className="text-[13px] leading-[1.4] font-bold text-deep-ocean">
                โหลดข้อมูลไม่สำเร็จ
              </p>
              {onRetry ? (
                <button
                  type="button"
                  onClick={onRetry}
                  className="cursor-pointer bg-azure-blue px-3 py-1.5 text-[12px] font-bold text-white shadow-[0_3px_0_0_var(--color-deep-ocean),0_-3px_0_0_var(--color-deep-ocean),3px_0_0_0_var(--color-deep-ocean),-3px_0_0_0_var(--color-deep-ocean)] transition-[filter] hover:brightness-110 active:translate-y-0.5"
                >
                  ลองใหม่
                </button>
              ) : null}
            </div>
          ) : isJoined ? (
            <div
              key="joined"
              className="relative z-10 flex min-h-0 flex-1 animate-[qa-content-fade-up_320ms_cubic-bezier(0.22,1,0.36,1)_both] flex-col justify-between gap-2 motion-reduce:animate-none"
            >
              <div className="flex min-h-0 flex-col gap-1">
                <p className="line-clamp-2 text-[13px] leading-[1.35] font-bold text-deep-ocean">
                  {ticket.workshop.name}
                </p>
                <div className="flex flex-col text-[12px] leading-[1.45] font-bold whitespace-nowrap text-deep-ocean">
                  {ticket.workshop.location ? (
                    <p className="flex items-center gap-1">
                      <Image
                        src="/images/workshop/ticket-map-pin.svg"
                        alt="ห้อง"
                        width={12}
                        height={12}
                        unoptimized
                        className="block shrink-0"
                      />
                      <span className="truncate">{ticket.workshop.location}</span>
                    </p>
                  ) : null}
                  <p className="flex items-center gap-1">
                    <Image
                      src="/images/workshop/ticket-clock.svg"
                      alt="เวลา"
                      width={12}
                      height={12}
                      unoptimized
                      className="block shrink-0"
                    />
                    <span className="tabular-nums">
                      {formatTimeRange(ticket.session.start_at, ticket.session.end_at)}
                    </span>
                  </p>
                </div>
              </div>

              {isCheckedIn ? (
                <div className="relative mx-auto mb-0.5 flex h-[38px] w-[calc(100%-8px)] shrink-0 items-center justify-center bg-dreamy-sky/30 px-2 text-[13px] leading-[1.6] font-bold whitespace-nowrap text-deep-ocean">
                  เข้าร่วมแล้ว
                </div>
              ) : isSessionCancelled ? (
                <div className="relative mx-auto mb-0.5 flex h-[38px] w-[calc(100%-8px)] shrink-0 items-center justify-center bg-blush-dawn px-2 text-[13px] leading-[1.6] font-bold whitespace-nowrap text-deep-coral">
                  รอบถูกยกเลิก
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={!ticket.can_cancel || isCancelling}
                  className={
                    "relative mx-auto mb-0.5 flex h-[38px] w-[calc(100%-8px)] shrink-0 cursor-pointer items-center justify-center bg-white px-2 text-[13px] leading-[1.6] font-bold whitespace-nowrap text-lotus-pink " +
                    "shadow-[0_4px_0_0_var(--color-lotus-pink-shadow),0_-4px_0_0_var(--color-lotus-pink-shadow),4px_0_0_0_var(--color-lotus-pink-shadow),-4px_0_0_0_var(--color-lotus-pink-shadow),inset_-4px_0_0_0_var(--color-lotus-pink),inset_0_-4px_0_0_var(--color-lotus-pink)] " +
                    "transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-blush-dawn active:translate-y-0.5 " +
                    "focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-lotus-pink " +
                    "disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none"
                  }
                >
                  ยกเลิกลงทะเบียน
                </button>
              )}
            </div>
          ) : (
            <div
              key="empty"
              className="relative z-10 flex flex-1 animate-[qa-content-fade-up_320ms_cubic-bezier(0.22,1,0.36,1)_both] flex-col items-center justify-center text-center text-[22px] leading-[1.25] font-bold tracking-[0.22px] text-azure-blue motion-reduce:animate-none"
            >
              <p className="whitespace-nowrap">คุณยังไม่ได้</p>
              <p className="whitespace-nowrap">ลงทะเบียน</p>
            </div>
          )}
        </div>

          {/* Dashed tear line centered between the left and right stubs */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-[207px] z-20 h-[160px] w-0.5"
          >
            <Image
              src="/images/ticket/workshop-divider.svg"
              alt=""
              width={112}
              height={2}
              unoptimized
              className={ROTATED}
            />
          </div>
        </div>
      </div>

      {isJoined ? (
        <div className="relative h-[147px] w-full max-w-[354px] overflow-hidden bg-white shadow-[0_4px_0_0_var(--color-moonlit-lavender),4px_0_0_0_var(--color-moonlit-lavender),0_-4px_0_0_var(--color-moonlit-lavender),-4px_0_0_0_var(--color-moonlit-lavender)]">
          <Image
            src="/images/event-map/workshop.webp"
            alt={`พื้นที่จัดกิจกรรม Workshop ชั้น 5 (${ticket.workshop.location ?? "อาคารวิศวฯ 100 ปี"})`}
            fill
            sizes="354px"
            className="object-cover"
          />
        </div>
      ) : null}
    </div>
  );
}
