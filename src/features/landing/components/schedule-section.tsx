"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

export type ScheduleVariant = "All-day" | "Default" | "Upcoming";

export interface ScheduleEntry {
  id: string;
  startTime: string;
  endTime: string;
  activity1: string;
  activity2?: string;
  floor: string;
  variant: ScheduleVariant;
}

const ALL_DAY_SCHEDULE: readonly ScheduleEntry[] = [
  {
    id: "allday-register-showcase",
    startTime: "09:00",
    endTime: "-16:00",
    activity1: "ลงทะเบียน,",
    activity2: "Showcase",
    floor: "ตึก 100 ปี ชั้น 1",
    variant: "All-day",
  },
  {
    id: "allday-qa",
    startTime: "09:00",
    endTime: "-16:00",
    activity1: "Q&A Session",
    floor: "ตึก 100 ปี ชั้น 4",
    variant: "All-day",
  },
];

const TIMED_SCHEDULE: readonly ScheduleEntry[] = [
  {
    id: "timed-workshop-1",
    startTime: "10:00",
    endTime: "-11:00",
    activity1: "Workshop #1",
    floor: "ตึก 100 ชั้น 5",
    variant: "Upcoming",
  },
  {
    id: "timed-workshop-2",
    startTime: "11:00",
    endTime: "-12:00",
    activity1: "Workshop #2",
    floor: "ตึก 100 ชั้น 5",
    variant: "Default",
  },
  {
    id: "timed-workshop-3",
    startTime: "13:00",
    endTime: "-14:00",
    activity1: "Workshop #3",
    floor: "ตึก 100 ชั้น 5",
    variant: "Default",
  },
  {
    id: "timed-workshop-4",
    startTime: "14:00",
    endTime: "-15:00",
    activity1: "Workshop #4",
    floor: "ตึก 100 ชั้น 5",
    variant: "Default",
  },
];

const SCHEDULE_DIVIDER_SRC: Record<ScheduleVariant, string> = {
  "All-day": "/images/home/schedule-divider-allday.svg",
  Upcoming: "/images/home/schedule-divider-upcoming.svg",
  Default: "/images/home/schedule-divider-default.svg",
};

const SCHEDULE_ROW_STYLE: Record<ScheduleVariant, string> = {
  "All-day":
    "bg-blush-dawn shadow-[0_4px_0_0_var(--color-lotus-pink),0_-4px_0_0_var(--color-lotus-pink),4px_0_0_0_var(--color-lotus-pink),-4px_0_0_0_var(--color-lotus-pink)]",
  Upcoming:
    "bg-dreamy-sky shadow-[0_4px_0_0_var(--color-morning-blue),0_-4px_0_0_var(--color-morning-blue),4px_0_0_0_var(--color-morning-blue),-4px_0_0_0_var(--color-morning-blue)]",
  Default: "bg-white",
};

export interface ScheduleItemRowProps {
  entry: ScheduleEntry;
  className?: string;
}

/** Single schedule row (Figma Schedule component 596:4164). */
export function ScheduleItemRow({ entry, className }: ScheduleItemRowProps) {
  return (
    <div
      className={cn(
        "relative flex w-full items-center gap-3 overflow-clip px-3 py-1 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 motion-reduce:transition-none",
        SCHEDULE_ROW_STYLE[entry.variant],
        className
      )}
    >
      <div className="flex w-[48px] shrink-0 flex-col items-start leading-[1.6] font-bold">
        <span className="-mb-2 w-full text-[16px] text-deep-ocean tabular-nums">
          {entry.startTime}
        </span>
        <span className="w-full text-[12px] text-twilight-indigo tabular-nums">
          {entry.endTime}
        </span>
      </div>

      {/* 32x2 SVG rotated 90deg to render the exact 2x32 vertical rounded divider */}
      <div
        aria-hidden="true"
        className="flex h-[32px] w-[2px] shrink-0 items-center justify-center"
      >
        <div className="flex-none rotate-90">
          <Image
            src={SCHEDULE_DIVIDER_SRC[entry.variant]}
            alt=""
            width={32}
            height={2}
            unoptimized
            className="block shrink-0"
          />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col items-start leading-[1.6]">
        <div className="-mb-1 flex w-full flex-wrap items-baseline gap-1 text-[16px] font-bold text-deep-ocean">
          <span>{entry.activity1}</span>
          {entry.activity2 ? <span>{entry.activity2}</span> : null}
        </div>
        <p className="w-full text-[14px] font-light text-twilight-indigo">{entry.floor}</p>
      </div>
    </div>
  );
}

export interface ScheduleCardProps {
  /** Start expanded with all timed slots visible (e.g. inside the Guest schedule dialog). */
  defaultExpanded?: boolean;
  /** Hide the expand/collapse toggle button when showing the full schedule directly. */
  hideToggleButton?: boolean;
  className?: string;
}

/** Schedule Card (Figma 588:3910). */
export function ScheduleCard({
  defaultExpanded = false,
  hideToggleButton = false,
  className,
}: ScheduleCardProps) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const primaryTimed = TIMED_SCHEDULE.slice(0, 2);
  const extraTimed = TIMED_SCHEDULE.slice(2);

  return (
    <div
      className={cn(
        "relative flex w-full flex-col items-center gap-6 overflow-clip px-4 pt-4 pb-6 shadow-[0_4px_0_0_var(--color-deep-midnight),0_-4px_0_0_var(--color-deep-midnight),4px_0_0_0_var(--color-deep-midnight),-4px_0_0_0_var(--color-deep-midnight)]",
        className
      )}
    >
      {/* White base + translucent underwater backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-white" />
        <Image
          src="/images/home/schedule-card-bg.png"
          alt=""
          fill
          unoptimized
          className="object-cover opacity-70"
        />
      </div>

      {/* All Day Schedule (Figma 588:3911) */}
      <div className="relative z-10 flex w-full flex-col items-center gap-3">
        <h3 className="text-[24px] leading-[1.2] font-bold tracking-[0.24px] whitespace-nowrap text-deep-coral">
          เปิดตลอดวัน
        </h3>
        <div className="flex w-full flex-col gap-3">
          {ALL_DAY_SCHEDULE.map((entry, idx) => (
            <div
              key={entry.id}
              style={{ animationDelay: `${120 + idx * 65}ms` }}
              className="animate-[home-card-enter_440ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none"
            >
              <ScheduleItemRow entry={entry} />
            </div>
          ))}
        </div>
      </div>

      {/* Timed Schedule (Figma 588:3934) */}
      <div className="relative z-10 flex w-full flex-col items-center gap-3">
        <h3 className="text-[24px] leading-[1.2] font-bold tracking-[0.24px] whitespace-nowrap text-twilight-indigo">
          ตารางเวลา
        </h3>
        <div className="flex w-full flex-col">
          <div className="flex w-full flex-col gap-3">
            {primaryTimed.map((entry, idx) => (
              <div
                key={entry.id}
                style={{ animationDelay: `${250 + idx * 65}ms` }}
                className="animate-[home-card-enter_440ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none"
              >
                <ScheduleItemRow entry={entry} />
              </div>
            ))}
          </div>

          {/* Smooth height/opacity accordion for additional Workshop rounds */}
          {extraTimed.length > 0 ? (
            <div
              aria-hidden={!expanded}
              className={cn(
                "-mx-1 grid transition-[grid-template-rows,opacity,margin-top] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                expanded ? "mt-3 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"
              )}
            >
              <div className="overflow-hidden px-1">
                <div className="flex w-full flex-col gap-3 py-1">
                  {extraTimed.map((entry) => (
                    <ScheduleItemRow key={entry.id} entry={entry} />
                  ))}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* View All Schedule button (Figma 596:4235) */}
      {!hideToggleButton ? (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="relative z-10 flex h-[40px] w-full cursor-pointer items-center justify-center bg-white px-4 py-2 text-[14px] leading-[1.6] font-bold whitespace-nowrap text-deep-ocean shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-dreamy-sky),inset_0_-4px_0_0_var(--color-dreamy-sky)] transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-blush-dawn/40 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-deep-ocean motion-reduce:transition-none"
        >
          {expanded ? "ย่อตารางเวลา" : "ดูตารางเวลาทั้งหมด"}
        </button>
      ) : null}
    </div>
  );
}

/** Schedule Section on User Home (Figma 596:4266). */
export function ScheduleSection({ className }: { className?: string }) {
  return (
    <section
      aria-labelledby="home-schedule-heading"
      className={cn(
        "flex w-full max-w-[402px] animate-[home-section-enter_520ms_cubic-bezier(0.22,1,0.36,1)_70ms_both] flex-col items-start gap-4 px-6 motion-reduce:animate-none",
        className
      )}
    >
      <h2
        id="home-schedule-heading"
        className="w-full font-display text-[40px] leading-[1.2] font-bold tracking-[0.6px] text-white"
      >
        Schedule
      </h2>
      <ScheduleCard />
    </section>
  );
}
