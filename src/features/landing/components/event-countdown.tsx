"use client";

import { useSyncExternalStore } from "react";

/** Event start: 12 December 2026, 09:00 Bangkok time */
export const EVENT_START_AT = Date.parse("2026-12-12T09:00:00+07:00");

const UNITS = [
  { label: "Days", seconds: 86_400, max: Infinity },
  { label: "Hours", seconds: 3_600, max: 24 },
  { label: "Minutes", seconds: 60, max: 60 },
  { label: "Seconds", seconds: 1, max: 60 },
] as const;

function subscribe(onTick: () => void) {
  const id = window.setInterval(onTick, 1000);
  return () => window.clearInterval(id);
}

// Whole seconds so the snapshot only changes once per tick
const getSnapshot = () => Math.floor(Date.now() / 1000);
// No clock on the server: render placeholders, then fill in after hydration
const getServerSnapshot = () => null;

/** Countdown box (Figma Landing Page > Frame 156) */
export function EventCountdown() {
  const nowSeconds = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const remaining =
    nowSeconds === null ? null : Math.max(0, Math.floor(EVENT_START_AT / 1000) - nowSeconds);

  return (
    <div
      role="timer"
      aria-label="เวลาที่เหลือก่อนเริ่มงาน"
      className="grid grid-cols-[repeat(4,64px)] gap-x-6 rounded-[8px] bg-deep-midnight px-4 py-2 text-center text-white"
    >
      {UNITS.map((unit) => {
        const value =
          remaining === null ? null : Math.floor(remaining / unit.seconds) % unit.max;

        return (
          <div key={unit.label} className="flex w-16 flex-col items-center">
            <span className="font-display text-[48px] leading-[1.2] font-bold tracking-[0.96px] tabular-nums">
              {value === null ? "--" : String(value).padStart(2, "0")}
            </span>
            <span className="text-[14px] leading-[1.6] font-light">{unit.label}</span>
          </div>
        );
      })}
    </div>
  );
}
