import Image from "next/image";
import { cn } from "@/lib/utils";
import type { LostFoundItem, LostFoundStatus } from "../types";

const STATUS_TIME_PREFIX: Record<LostFoundStatus, string> = {
  Lost: "หายเมื่อ",
  Found: "เจอเมื่อ",
  Done: "รับคืนเมื่อ",
};

export interface LostFoundCardProps {
  item: LostFoundItem;
  className?: string;
}

/**
 * Lost & Found item card (Figma 609:3564 — Status=Lost | Found | Done).
 * Lost cards display both time and location; Found and Done cards display time only.
 */
export function LostFoundCard({ item, className }: LostFoundCardProps) {
  const timeLabel = `${STATUS_TIME_PREFIX[item.status]} ${item.time} น.`;

  return (
    <article
      className={cn(
        "group flex w-full flex-col items-start overflow-hidden rounded-[4px] bg-white transition-[transform,box-shadow] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[0_10px_22px_rgba(12,24,62,0.35)] motion-reduce:transition-none",
        className
      )}
    >
      <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-[8px]">
        <Image
          src={item.imageUrl}
          alt={item.name}
          fill
          unoptimized
          className="object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] motion-reduce:transition-none"
        />
      </div>

      <div className="flex w-full flex-col items-start px-2 pt-1 pb-2">
        <h3 className="w-full break-words text-[16px] leading-[1.6] font-bold text-deep-ocean">
          {item.name}
        </h3>

        <div className="flex w-full flex-col items-start">
          <div className="flex w-full items-center gap-2">
            <Image
              src="/images/lost-found/clock.svg"
              alt=""
              width={12}
              height={12}
              unoptimized
              className="block shrink-0"
            />
            <span className="truncate text-[14px] leading-[1.6] font-light text-twilight-indigo">
              {timeLabel}
            </span>
          </div>

          {item.status === "Lost" && item.location ? (
            <div className="flex w-full items-center gap-2">
              <Image
                src="/images/lost-found/map-pin.svg"
                alt=""
                width={12}
                height={12}
                unoptimized
                className="block shrink-0"
              />
              <span className="truncate text-[14px] leading-[1.6] font-light text-twilight-indigo">
                {item.location}
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}
