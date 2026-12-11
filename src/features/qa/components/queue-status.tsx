import { cn } from "@/lib/utils";
import { formatQueueNumber } from "../types";

export interface QueueStatusProps {
  currentQueueNo: number | null;
  waitingCount: number | null;
  size?: "lg" | "sm";
  variant?: "light" | "dark";
  className?: string;
}

export function QueueStatus({
  currentQueueNo,
  waitingCount,
  size = "lg",
  variant = "light",
  className,
}: QueueStatusProps) {
  const isCompact = size === "sm";
  const isDark = variant === "dark";

  return (
    <div
      className={cn(
        "flex items-center justify-center gap-12 text-center",
        className
      )}
    >
      <div className="flex shrink-0 flex-col items-center gap-1">
        <p
          className={cn(
            "font-bold",
            isDark ? "text-white" : "text-deep-ocean",
            isCompact
              ? "text-[16px] leading-[1.6]"
              : isDark
                ? "text-[24px] leading-[1.2] tracking-[0.24px]"
                : "text-[20px] leading-[1.2] tracking-[0.1px]"
          )}
        >
          กำลังเรียกคิว
        </p>
        <p
          key={currentQueueNo ?? "none"}
          className={cn(
            "animate-[landing-digit-tick_260ms_cubic-bezier(0.22,1,0.36,1)] font-display font-bold leading-[1.2] text-moonlit-lavender tabular-nums motion-reduce:animate-none",
            isCompact
              ? "text-[32px] tracking-[0.48px]"
              : "text-[48px] tracking-[0.96px]"
          )}
        >
          {currentQueueNo !== null ? formatQueueNumber(currentQueueNo) : "---"}
        </p>
      </div>

      <div className="flex shrink-0 flex-col items-center gap-1">
        <p
          className={cn(
            "font-light leading-[1.6]",
            isDark ? "text-white" : "text-deep-ocean",
            isCompact ? "text-[14px]" : "text-[16px]"
          )}
        >
          มีคิวรออยู่อีก
        </p>
        <p
          key={waitingCount ?? "none"}
          className={cn(
            "animate-[landing-digit-tick_260ms_cubic-bezier(0.22,1,0.36,1)] font-bold tabular-nums motion-reduce:animate-none",
            isDark ? "text-dreamy-sky" : "text-sapphire-blue",
            isCompact
              ? "text-[16px] leading-[1.6]"
              : "text-[20px] leading-[1.2] tracking-[0.1px]"
          )}
        >
          {waitingCount !== null ? `${waitingCount} คิว` : "- คิว"}
        </p>
      </div>
    </div>
  );
}
