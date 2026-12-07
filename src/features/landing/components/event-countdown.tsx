"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";

/** Event start: 12 December 2026, 09:00 Bangkok time */
export const EVENT_START_AT = Date.parse("2026-12-12T09:00:00+07:00");

const UNITS = [
  { label: "days", seconds: 86_400, max: Infinity },
  { label: "hours", seconds: 3_600, max: 24 },
  { label: "minutes", seconds: 60, max: 60 },
  { label: "seconds", seconds: 1, max: 60 },
] as const;

function subscribe(onTick: () => void) {
  const id = window.setInterval(onTick, 1000);
  return () => window.clearInterval(id);
}

// Whole seconds so the snapshot only changes once per tick
const getSnapshot = () => Math.floor(Date.now() / 1000);
// No clock on the server: render placeholders, then fill in after hydration
const getServerSnapshot = () => null;

/** Countdown tiles over octopus silhouettes (Figma Landing Page > 499:895) */
export function EventCountdown() {
  const nowSeconds = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const remaining =
    nowSeconds === null ? null : Math.max(0, Math.floor(EVENT_START_AT / 1000) - nowSeconds);

  return (
    <div
      role="timer"
      aria-label="เวลาที่เหลือก่อนเริ่มงาน"
      className="grid w-full max-w-[384px] grid-cols-4 items-center text-center text-white select-none"
    >
      {UNITS.map((unit, index) => {
        const value =
          remaining === null ? null : Math.floor(remaining / unit.seconds) % unit.max;
        const displayValue = value === null ? "--" : String(value).padStart(2, "0");

        return (
          <div
            key={unit.label}
            style={{ animationDelay: `${220 + index * 70}ms` }}
            className="animate-[landing-fade-up_520ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none"
          >
            <div
              style={{ animationDelay: `${-index * 0.9}s` }}
              className="relative flex aspect-[96/80] w-full animate-[landing-octopus-bob_4.2s_ease-in-out_infinite] flex-col items-center justify-center px-1 will-change-transform motion-reduce:animate-none"
            >
              <Image
                src="/images/landing/countdown-octopus.png"
                alt=""
                fill
                priority
                unoptimized
                className="pointer-events-none object-cover"
              />
              <span
                key={displayValue}
                className="relative z-10 -mb-2 animate-[landing-digit-tick_260ms_cubic-bezier(0.22,1,0.36,1)] font-display text-[min(40px,10vw)] leading-[1.2] font-bold tracking-[0.6px] tabular-nums motion-reduce:animate-none"
              >
                {displayValue}
              </span>
              <span className="relative z-10 text-[min(16px,4vw)] leading-[1.6] font-light">
                {unit.label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
