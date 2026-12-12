import { cn } from "@/lib/utils";
import type { WorkshopCardStatus } from "../types";

interface WorkshopSeatIndicatorProps {
  status: WorkshopCardStatus;
  registered?: number | null;
  capacity: number;
  /** Registration opening time ("11:00"), shown while the session is not open yet */
  opensAt: string;
}

function seatLabel({ status, registered, capacity, opensAt }: WorkshopSeatIndicatorProps) {
  switch (status) {
    case "open":
    case "overlap":
      if (typeof registered === "number") {
        return `เหลือ ${Math.max(0, capacity - registered)} ที่นั่ง`;
      }
      return `รับ ${capacity} ที่นั่ง`;
    case "not-open-yet":
      return `รับสมัคร ${opensAt}`;
    case "full":
      return "ไม่มีที่ว่าง";
    case "closed":
    case "registered":
      // Figma uses the same copy for both variants
      return "เลยเวลาลงทะเบียน";
  }
}

/** "29/30 เหลือ 1 ที่นั่ง" block on the Workshop Card */
export function WorkshopSeatIndicator(props: WorkshopSeatIndicatorProps) {
  const { status, registered, capacity } = props;
  const muted = status === "full" || status === "closed" || status === "overlap";
  const strong = status === "registered";

  return (
    <div
      className={cn(
        "flex w-[168px] shrink-0 items-center gap-3 text-center font-bold whitespace-nowrap",
        muted && "text-morning-blue",
        strong && "text-deep-ocean"
      )}
    >
      <p className="flex items-center leading-[1.2]">
        <span
          className={cn(
            "text-[32px] tracking-[0.48px]",
            !muted && !strong && "text-twilight-indigo"
          )}
        >
          {typeof registered === "number" ? registered : "-"}
        </span>
        <span className={cn("text-[20px] tracking-[0.1px]", !muted && !strong && "text-deep-ocean")}>
          /{capacity}
        </span>
      </p>
      <p className={cn("text-[12px] leading-[1.6]", !muted && !strong && "text-deep-ocean")}>
        {seatLabel(props)}
      </p>
    </div>
  );
}
