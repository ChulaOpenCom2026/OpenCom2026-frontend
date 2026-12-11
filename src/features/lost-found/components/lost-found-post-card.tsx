import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import type { PublicLostFoundItem } from "../types";
import { getLostFoundTimeLabel, resolveLostFoundUiStatus } from "../utils";

export interface LostFoundCardProps {
  item: PublicLostFoundItem;
  href?: string;
  className?: string;
}

/**
 * Lost & Found item card (Figma 605:3539 / 609:3564 — Status=Lost | Found | Done).
 * Lost cards display both time and location (when available); Found and Done cards display time only.
 * Clicking a card navigates to the Lost & Found detail screen (`/lost-found/[itemId]`).
 */
export function LostFoundCard({ item, href, className }: LostFoundCardProps) {
  const uiStatus = resolveLostFoundUiStatus(item);
  const timeLabel = getLostFoundTimeLabel(item);
  const targetHref = href ?? `/lost-found/${encodeURIComponent(item.id)}`;

  return (
    <Link
      href={targetHref}
      className={cn(
        "block w-full rounded-[4px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lotus-pink",
        className,
      )}
    >
      <article className="group flex h-full w-full flex-col items-start overflow-hidden rounded-[4px] bg-white transition-[transform,box-shadow] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:shadow-[0_10px_22px_rgba(12,24,62,0.35)] active:translate-y-0 motion-reduce:transition-none">
        <div className="relative aspect-square w-full shrink-0 overflow-hidden rounded-[8px] bg-blush-dawn">
          {item.image_url ? (
            <Image
              src={item.image_url}
              alt={item.name}
              fill
              unoptimized
              className="object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04] motion-reduce:transition-none"
            />
          ) : (
            <div className="flex size-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-blush-dawn to-dreamy-sky/40 p-4 text-center">
              <Image
                src="/images/lost-found/search.svg"
                alt=""
                width={32}
                height={32}
                unoptimized
                className="block shrink-0 opacity-60"
              />
              <span className="text-[12px] leading-[1.4] font-medium text-deep-ocean/70">
                ไม่มีรูปภาพ
              </span>
            </div>
          )}
        </div>

        <div className="flex w-full flex-col items-start px-2 pt-1 pb-2">
          <h3 className="line-clamp-2 w-full break-words text-[16px] leading-[1.6] font-bold text-deep-ocean">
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

            {uiStatus === "Lost" && item.location ? (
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
    </Link>
  );
}
