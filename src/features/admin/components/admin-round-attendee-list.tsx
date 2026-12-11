"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { formatTimeRange } from "@/features/workshop/utils";
import type { AdminWorkshopRegistrant } from "../api/admin-monitor.api";

const TIME_WITH_SECONDS_FORMAT = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
  timeZone: "Asia/Bangkok",
});

function formatRegisteredTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }
  return `${TIME_WITH_SECONDS_FORMAT.format(date)} น.`;
}

export interface SelectedWorkshopSessionSummary {
  sessionId: string;
  workshopName: string;
  location: string | null;
  startAt: string;
  endAt: string;
  registeredCount: number;
  capacity: number;
  statusLabel: string;
  statusToneClass: string;
}

export interface AdminRoundAttendeeListProps {
  selectedSession: SelectedWorkshopSessionSummary | null;
  registrants: readonly AdminWorkshopRegistrant[];
  isLoading?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

/**
 * Right-hand Participant Panel for Admin Dashboard (Figma 826:10112).
 * Displays selected session details, pixel search bar (`>_ ค้นหาชื่อ`),
 * and the numbered list of registered attendees with timestamps.
 */
export function AdminRoundAttendeeList({
  selectedSession,
  registrants,
  isLoading = false,
  isError = false,
  onRetry,
}: AdminRoundAttendeeListProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredRegistrants = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return registrants;
    }
    return registrants.filter(({ user }) => {
      const fullName = `${user.first_name} ${user.last_name}`.toLowerCase();
      return (
        fullName.includes(query) ||
        user.nickname.toLowerCase().includes(query) ||
        user.username.toLowerCase().includes(query)
      );
    });
  }, [registrants, searchQuery]);

  if (!selectedSession) {
    return (
      <aside className="flex w-full flex-col items-center justify-center rounded-[16px] border border-dreamy-sky/30 bg-twilight-indigo/20 p-6 text-center backdrop-blur-[4px] lg:min-h-[420px] lg:w-[384px]">
        <p className="text-[16px] font-bold text-white">เลือกรอบ Workshop</p>
        <p className="mt-1 text-[14px] font-light text-dreamy-sky">
          คลิกที่รอบเวลาทางซ้ายเพื่อดูรายชื่อผู้ลงทะเบียน
        </p>
      </aside>
    );
  }

  return (
    <aside
      aria-label="รายชื่อผู้ลงทะเบียน Workshop"
      className="flex w-full shrink-0 flex-col gap-6 rounded-[16px] border border-dreamy-sky/30 bg-twilight-indigo/20 p-6 backdrop-blur-[4px] lg:w-[384px]"
    >
      {/* Selected Session Details + Search Bar (Figma 826:10113) */}
      <div className="flex w-full flex-col gap-4">
        <div className="flex w-full flex-col gap-3">
          <div className="flex w-full flex-col gap-2">
            <h2 className="text-[24px] leading-[1.2] font-bold tracking-[0.24px] text-white">
              {selectedSession.workshopName}
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-[16px] leading-[1.6] font-bold text-dreamy-sky">
              {selectedSession.location ? (
                <span className="flex items-center gap-1 whitespace-nowrap">
                  <Image
                    src="/images/admin/location-icon.svg"
                    alt=""
                    width={20}
                    height={20}
                    unoptimized
                    className="block size-5 shrink-0"
                  />
                  {selectedSession.location}
                </span>
              ) : null}
              <span className="flex items-center gap-1 whitespace-nowrap tabular-nums">
                <Image
                  src="/images/admin/time-icon.svg"
                  alt=""
                  width={20}
                  height={20}
                  unoptimized
                  className="block size-5 shrink-0"
                />
                {formatTimeRange(selectedSession.startAt, selectedSession.endAt)}
              </span>
            </div>
          </div>

          <div
            className={`flex items-baseline gap-3 font-bold whitespace-nowrap ${selectedSession.statusToneClass}`}
          >
            <p className="leading-[1.2] tabular-nums">
              <span className="text-[32px] tracking-[0.48px]">
                {selectedSession.registeredCount}
              </span>
              <span className="text-[20px] tracking-[0.1px]">/{selectedSession.capacity}</span>
            </p>
            <p className="text-[12px] leading-[1.6]">{selectedSession.statusLabel}</p>
          </div>
        </div>

        {/* Terminal-style Pixel Search Bar (Figma 826:10129) */}
        <label className="flex h-[56px] w-full items-center justify-between gap-2 bg-deep-ocean px-4 py-3 shadow-[0_4px_0_0_var(--color-dreamy-sky),0_-4px_0_0_var(--color-dreamy-sky),4px_0_0_0_var(--color-dreamy-sky),-4px_0_0_0_var(--color-dreamy-sky)]">
          <span className="shrink-0 font-mono text-[16px] leading-[1.6] font-light text-lotus-pink">
            &gt;_
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="ค้นหาชื่อ"
            aria-label="ค้นหาชื่อผู้ลงทะเบียน"
            className="min-w-0 flex-1 bg-transparent text-[16px] leading-[1.6] font-light text-white outline-none placeholder:text-dreamy-sky/50"
          />
          <Image
            src="/images/admin/search-icon.svg"
            alt=""
            width={24}
            height={24}
            unoptimized
            className="block size-6 shrink-0"
          />
        </label>
      </div>

      {/* Participant List Table (Figma 826:10130) */}
      <div className="w-full overflow-hidden rounded-[8px] bg-sapphire-blue">
        {isLoading ? (
          <div className="divide-y divide-morning-blue/50" aria-busy="true">
            {[0, 1, 2, 3, 4].map((idx) => (
              <div key={idx} className="flex h-[56px] items-center gap-3 px-3">
                <div className="size-6 animate-pulse rounded-full bg-dreamy-sky/30" />
                <div className="h-4 flex-1 animate-pulse rounded bg-white/25" />
                <div className="h-4 w-20 animate-pulse rounded bg-white/20" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center gap-2 px-4 py-8 text-center text-white">
            <p className="text-[14px] font-bold">ไม่สามารถโหลดรายชื่อผู้ลงทะเบียนได้</p>
            {onRetry ? (
              <button
                type="button"
                onClick={onRetry}
                className="cursor-pointer rounded bg-white px-3 py-1.5 text-[12px] font-bold text-deep-ocean"
              >
                ลองใหม่
              </button>
            ) : null}
          </div>
        ) : filteredRegistrants.length === 0 ? (
          <div className="px-4 py-10 text-center text-[14px] font-light text-white/85">
            {searchQuery.trim() ? "ไม่พบรายชื่อที่ค้นหา" : "ยังไม่มีผู้ลงทะเบียนในรอบนี้"}
          </div>
        ) : (
          <ul className="max-h-[448px] divide-y divide-morning-blue overflow-y-auto">
            {filteredRegistrants.map((item, index) => (
              <li
                key={item.registration_id}
                className="flex h-[56px] items-center gap-2.5 bg-sapphire-blue px-3 transition-colors hover:bg-azure-blue/80"
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full border border-dreamy-sky text-[12px] leading-[1.6] font-bold text-dreamy-sky tabular-nums">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 truncate text-[16px] leading-[1.6] font-bold text-white">
                  {item.user.first_name} {item.user.last_name}
                </span>
                <span className="shrink-0 text-[15px] leading-[1.6] font-light whitespace-nowrap text-white tabular-nums">
                  {formatRegisteredTime(item.registered_at)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
