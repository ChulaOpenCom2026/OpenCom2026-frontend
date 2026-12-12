"use client";

import { ChevronDown } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  formatStageCountdown,
  STAGE_SESSIONS,
  STAGE_VENUE,
  type StageAccent,
} from "../stage-schedule";
import { useActiveStageNotification } from "../use-stage-clock";

const CARD_OUTLINE_STYLE: Record<StageAccent, string> = {
  pink: "shadow-[0_4px_0_0_var(--color-lotus-pink),0_-4px_0_0_var(--color-lotus-pink),4px_0_0_0_var(--color-lotus-pink),-4px_0_0_0_var(--color-lotus-pink)]",
  sky: "shadow-[0_4px_0_0_var(--color-dreamy-sky),0_-4px_0_0_var(--color-dreamy-sky),4px_0_0_0_var(--color-dreamy-sky),-4px_0_0_0_var(--color-dreamy-sky)]",
  lavender:
    "shadow-[0_4px_0_0_var(--color-moonlit-lavender),0_-4px_0_0_var(--color-moonlit-lavender),4px_0_0_0_var(--color-moonlit-lavender),-4px_0_0_0_var(--color-moonlit-lavender)]",
};

const HEADER_BAND_STYLE: Record<StageAccent, string> = {
  pink: "bg-blush-dawn border-b-2 border-lotus-pink/50",
  sky: "bg-dreamy-sky/45 border-b-2 border-morning-blue/40",
  lavender: "bg-moonlit-lavender/30 border-b-2 border-moonlit-lavender/60",
};

const SESSION_BADGE_STYLE: Record<StageAccent, string> = {
  pink: "text-deep-coral",
  sky: "text-sapphire-blue",
  lavender: "text-twilight-indigo",
};

const CHEVRON_BADGE_STYLE: Record<StageAccent, string> = {
  pink: "bg-blush-dawn text-deep-coral",
  sky: "bg-dreamy-sky/50 text-deep-ocean",
  lavender: "bg-moonlit-lavender/35 text-deep-ocean",
};

export interface StageActivitySectionProps {
  id?: string;
  focusedSessionId?: string | null;
  onClearFocusedSession?: () => void;
  className?: string;
}

/** Stage Activity Section displayed below Schedule on the Home page. */
export function StageActivitySection({
  id = "stage-activity-section",
  focusedSessionId = null,
  onClearFocusedSession,
  className,
}: StageActivitySectionProps) {
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(() => new Set());
  const activeNotification = useActiveStageNotification();

  const expandedCount = STAGE_SESSIONS.filter(
    (session) => expandedIds.has(session.id) || focusedSessionId === session.id
  ).length;
  const allExpanded = expandedCount === STAGE_SESSIONS.length;

  function toggleSession(sessionId: string) {
    if (focusedSessionId === sessionId) {
      onClearFocusedSession?.();
      setExpandedIds((prev) => {
        if (!prev.has(sessionId)) return prev;
        const next = new Set(prev);
        next.delete(sessionId);
        return next;
      });
      return;
    }

    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(sessionId)) {
        next.delete(sessionId);
      } else {
        next.add(sessionId);
      }
      return next;
    });
  }

  function handleToggleAll() {
    if (allExpanded) {
      onClearFocusedSession?.();
      setExpandedIds(new Set());
    } else {
      setExpandedIds(new Set(STAGE_SESSIONS.map((session) => session.id)));
    }
  }

  return (
    <section
      id={id}
      aria-labelledby="home-stage-activity-heading"
      className={cn(
        "flex w-full max-w-[402px] scroll-mt-24 animate-[home-section-enter_540ms_cubic-bezier(0.22,1,0.36,1)_120ms_both] flex-col items-start gap-5 px-6 motion-reduce:animate-none",
        className
      )}
    >
      {/* Section Header */}
      <header className="flex w-full flex-col items-start gap-1.5">
        <h2
          id="home-stage-activity-heading"
          className="w-full font-display text-[40px] leading-[1.15] font-bold tracking-[0.6px] text-white"
        >
          <span>Stage </span>
          <span className="text-lotus-pink">Activity</span>
        </h2>
        <p className="text-[15px] leading-[1.6] font-normal text-blush-dawn">
          ฟังตรงจากคนในวงการ ก่อนตัดสินใจเรียนวิศวะคอม
        </p>
      </header>

      {/* Venue Banner */}
      <div className="flex w-full items-center gap-2.5 bg-twilight-indigo px-4 py-2.5 shadow-[0_4px_0_0_var(--color-deep-midnight),0_-4px_0_0_var(--color-deep-midnight),4px_0_0_0_var(--color-deep-midnight),-4px_0_0_0_var(--color-deep-midnight)]">
        <Image
          src="/images/lost-found/map-pin-white.svg"
          alt=""
          width={20}
          height={20}
          unoptimized
          className="block shrink-0"
        />
        <p className="text-[15px] leading-[1.5] font-bold text-white">{STAGE_VENUE}</p>
      </div>

      {/* Stage Sessions List */}
      <ol className="flex w-full flex-col gap-5">
        {STAGE_SESSIONS.map((session, idx) => {
          const isExpanded = expandedIds.has(session.id) || focusedSessionId === session.id;
          const panelId = `${session.id}-details`;
          const isActiveSession = activeNotification?.session.id === session.id;
          const isLiveSession = isActiveSession && activeNotification.phase === "live";
          const isUpcomingSession = isActiveSession && activeNotification.phase === "upcoming";

          return (
            <li
              key={session.id}
              style={{ animationDelay: `${180 + idx * 75}ms` }}
              className="animate-[home-card-enter_440ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none"
            >
              <article
                className={cn(
                  "flex w-full flex-col overflow-clip bg-white transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 motion-reduce:transition-none",
                  CARD_OUTLINE_STYLE[session.accent]
                )}
              >
                <h3 className="w-full">
                  <button
                    type="button"
                    onClick={() => toggleSession(session.id)}
                    aria-expanded={isExpanded}
                    aria-controls={panelId}
                    className="group flex w-full cursor-pointer flex-col text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-deep-ocean"
                  >
                    {/* Time & Session Header Bar */}
                    <span
                      className={cn(
                        "flex w-full items-center justify-between gap-2 px-4 py-2",
                        HEADER_BAND_STYLE[session.accent]
                      )}
                    >
                      <time
                        dateTime={session.dateTimeStart}
                        className="flex items-center gap-1.5 font-mono text-[14px] leading-[1.4] font-bold text-deep-ocean tabular-nums"
                      >
                        <Image
                          src="/images/workshop/clock.svg"
                          alt=""
                          width={16}
                          height={16}
                          unoptimized
                          className="block shrink-0"
                        />
                        <span>{session.timeRange}</span>
                      </time>
                      <span className="flex items-center gap-1.5">
                        {isLiveSession ? (
                          <span className="inline-flex items-center gap-1 bg-deep-coral px-1.5 py-0.5 font-mono text-[10px] leading-[1.3] font-bold tracking-[0.06em] text-white uppercase">
                            <span className="size-1.5 rounded-full bg-white" aria-hidden="true" />
                            LIVE
                          </span>
                        ) : isUpcomingSession ? (
                          <span className="inline-flex items-center bg-deep-ocean px-1.5 py-0.5 font-mono text-[10px] leading-[1.3] font-bold text-white tabular-nums">
                            อีก {formatStageCountdown(activeNotification.msUntilStart)}
                          </span>
                        ) : null}
                        <span
                          className={cn(
                            "font-mono text-[11px] leading-[1.4] font-bold tracking-[0.08em] uppercase",
                            SESSION_BADGE_STYLE[session.accent]
                          )}
                        >
                          {session.sessionNumber}
                        </span>
                      </span>
                    </span>

                    {/* Title & Expand Indicator Row */}
                    <span className="flex w-full items-center justify-between gap-3 px-4 py-3">
                      <span className="text-[18px] leading-[1.35] font-bold text-deep-ocean">
                        {session.title}
                      </span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          "flex size-7 shrink-0 items-center justify-center rounded-sm transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                          CHEVRON_BADGE_STYLE[session.accent],
                          isExpanded && "rotate-180"
                        )}
                      >
                        <ChevronDown className="size-4" />
                      </span>
                    </span>
                  </button>
                </h3>

                {/* Collapsible Description */}
                <div
                  id={panelId}
                  aria-hidden={!isExpanded}
                  className={cn(
                    "grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                    isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="border-t border-deep-ocean/10 px-4 pt-2.5 pb-3.5">
                      <p className="text-[14px] leading-[1.65] font-normal text-twilight-indigo">
                        {session.description}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ol>

      {/* Expand / Collapse All Button (matching ScheduleCard button style) */}
      <button
        type="button"
        onClick={handleToggleAll}
        aria-expanded={allExpanded}
        className="relative flex h-[40px] w-full cursor-pointer items-center justify-center bg-white px-4 py-2 text-[14px] leading-[1.6] font-bold whitespace-nowrap text-deep-ocean shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-dreamy-sky),inset_0_-4px_0_0_var(--color-dreamy-sky)] transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-blush-dawn/40 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none"
      >
        {allExpanded ? "ซ่อนรายละเอียดทั้งหมด" : "ดูรายละเอียดทั้งหมด"}
      </button>
    </section>
  );
}
