"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import type { WorkshopSessionItem } from "../types";

export interface WorkshopTicketBannerProps {
  workshop: WorkshopSessionItem;
  onCancelClick: (workshop: WorkshopSessionItem) => void;
  className?: string;
}

export function WorkshopTicketBanner({
  workshop,
  onCancelClick,
  className,
}: WorkshopTicketBannerProps) {
  return (
    <div
      className={cn(
        "flex w-full justify-center overflow-visible",
        className
      )}
    >
      <div
        className="relative flex h-[160px] w-[354px] shrink-0 origin-top animate-[qa-card-enter_320ms_cubic-bezier(0.22,1,0.36,1)_both] max-[390px]:scale-[0.94] max-[365px]:scale-[0.88] motion-reduce:animate-none"
        aria-label={`บัตรลงทะเบียน ${workshop.name}`}
      >
        {/* Left navy stub (208 x 160) */}
        <div className="relative flex h-[160px] w-[208px] shrink-0 items-center justify-center">
          <Image
            src="/images/workshop/ticket-stub-navy.svg"
            alt=""
            width={160}
            height={208}
            unoptimized
            loading="eager"
            className="pointer-events-none absolute top-1/2 left-1/2 block max-w-none shrink-0 -translate-x-1/2 -translate-y-1/2 rotate-90"
          />

          <div className="relative z-10 flex h-[72px] w-[120px] items-center justify-center bg-morning-blue">
            <p className="w-[64px] font-sans text-[14px] font-bold leading-[1.6] text-white">
              OpenCom CU 2026
            </p>
          </div>
        </div>

        {/* Center vertical dashed perforation */}
        <Image
          src="/images/workshop/ticket-divider.svg"
          alt=""
          width={160}
          height={2}
          unoptimized
          loading="eager"
          className="pointer-events-none absolute top-1/2 left-[208px] z-20 block max-w-none shrink-0 -translate-x-1/2 -translate-y-1/2 rotate-90"
        />

        {/* Right white stub (146 x 160) */}
        <div className="relative flex h-[160px] w-[146px] shrink-0 flex-col justify-between px-2 pt-2.5 pb-3">
          <Image
            src="/images/workshop/ticket-stub-white.svg"
            alt=""
            width={160}
            height={146}
            unoptimized
            loading="eager"
            className="pointer-events-none absolute top-1/2 left-1/2 block max-w-none shrink-0 -translate-x-1/2 -translate-y-1/2 rotate-90"
          />

          <div className="relative z-10 flex w-full flex-col gap-1">
            <p className="line-clamp-2 font-sans text-[14px] font-bold leading-[1.5] text-black">
              {workshop.name}
            </p>

            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <Image
                  src="/images/workshop/ticket-map-pin.svg"
                  alt=""
                  width={12}
                  height={12}
                  unoptimized
                  className="block shrink-0"
                />
                <span className="font-sans text-[12px] font-bold leading-[1.5] whitespace-nowrap text-deep-ocean">
                  {workshop.room}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Image
                  src="/images/workshop/ticket-clock.svg"
                  alt=""
                  width={12}
                  height={12}
                  unoptimized
                  className="block shrink-0"
                />
                <span className="font-sans text-[12px] font-bold leading-[1.5] whitespace-nowrap text-deep-ocean">
                  {workshop.timeSlot}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onCancelClick(workshop)}
            className="relative z-10 mx-auto inline-flex h-[36px] w-[119px] shrink-0 cursor-pointer items-center justify-center rounded-none bg-white px-3 py-1.5 font-sans text-[14px] font-bold leading-[1.6] whitespace-nowrap text-lotus-pink select-none shadow-[0_4px_0_0_var(--color-lotus-pink-shadow),0_-4px_0_0_var(--color-lotus-pink-shadow),4px_0_0_0_var(--color-lotus-pink-shadow),-4px_0_0_0_var(--color-lotus-pink-shadow),inset_-4px_0_0_0_var(--color-lotus-pink),inset_0_-4px_0_0_var(--color-lotus-pink)] transition-[transform,filter,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:brightness-[1.02] active:translate-y-[2px] active:shadow-[0_4px_0_0_var(--color-lotus-pink-shadow),0_-4px_0_0_var(--color-lotus-pink-shadow),4px_0_0_0_var(--color-lotus-pink-shadow),-4px_0_0_0_var(--color-lotus-pink-shadow),inset_-1px_0_0_0_var(--color-lotus-pink),inset_0_-1px_0_0_var(--color-lotus-pink)] focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-deep-ocean motion-reduce:transition-none"
          >
            ยกเลิกลงทะเบียน
          </button>
        </div>
      </div>
    </div>
  );
}
