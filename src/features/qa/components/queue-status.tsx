import { cn } from "@/lib/utils";
import { formatQueueNumber } from "../types";

export interface QueueStatusProps {
  currentQueueNo: number;
  waitingCount: number;
  size?: "lg" | "sm";
  className?: string;
}

export function QueueStatus({
  currentQueueNo,
  waitingCount,
  size = "lg",
  className,
}: QueueStatusProps) {
  const isCompact = size === "sm";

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
            "font-bold text-deep-ocean",
            isCompact
              ? "text-[16px] leading-[1.6]"
              : "text-[20px] leading-[1.2] tracking-[0.1px]"
          )}
        >
          กำลังเรียกคิว
        </p>
        <p
          className={cn(
            "font-display font-bold leading-[1.2] text-moonlit-lavender tabular-nums",
            isCompact
              ? "text-[32px] tracking-[0.48px]"
              : "text-[48px] tracking-[0.96px]"
          )}
        >
          {formatQueueNumber(currentQueueNo)}
        </p>
      </div>

      <div className="flex shrink-0 flex-col items-center gap-1">
        <p
          className={cn(
            "font-light leading-[1.6] text-deep-ocean",
            isCompact ? "text-[14px]" : "text-[16px]"
          )}
        >
          มีคิวรออยู่อีก
        </p>
        <p
          className={cn(
            "font-bold text-sapphire-blue tabular-nums",
            isCompact
              ? "text-[16px] leading-[1.6]"
              : "text-[20px] leading-[1.2] tracking-[0.1px]"
          )}
        >
          {waitingCount} คิว
        </p>
      </div>
    </div>
  );
}
