"use client";

import Image from "next/image";
import type { AdminQaTicketLogItem } from "@/features/qa/api/qa.api";
import { formatQueueNumber } from "@/features/qa/types";
import { cn } from "@/lib/utils";
import { AdminQaPixelButton } from "./admin-qa-controls";

const STATUS_LABELS: Record<string, { label: string; className: string; badgeClass: string }> = {
  waiting: {
    label: "Waiting",
    className: "text-dreamy-sky",
    badgeClass: "bg-deep-ocean/80 text-dreamy-sky border-dreamy-sky/40",
  },
  called: {
    label: "Called",
    className: "text-blush-dawn font-bold",
    badgeClass: "bg-blush-dawn/15 text-blush-dawn border-blush-dawn/40",
  },
  grace: {
    label: "Grace (Skipped)",
    className: "text-moonlit-lavender font-bold",
    badgeClass: "bg-moonlit-lavender/15 text-moonlit-lavender border-moonlit-lavender/40",
  },
  joined: {
    label: "Joined",
    className: "text-white font-bold",
    badgeClass: "bg-azure-blue/60 text-white border-morning-blue/50",
  },
  skipped: {
    label: "Skipped",
    className: "text-lotus-pink",
    badgeClass: "bg-lotus-pink/15 text-lotus-pink border-lotus-pink/40",
  },
  cancelled: {
    label: "Cancelled",
    className: "text-white/60",
    badgeClass: "bg-deep-ocean/60 text-white/65 border-white/20",
  },
};

function formatBangkokTime(iso: string | null): string {
  if (!iso) {
    return "-";
  }
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return new Intl.DateTimeFormat("th-TH", {
    timeZone: "Asia/Bangkok",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(date);
}

function formatShortUserId(userId: string): string {
  return userId.length > 8 ? userId.slice(0, 8) : userId;
}

export interface AdminQaLogViewProps {
  tickets: AdminQaTicketLogItem[];
  totalFiltered: number;
  sessionTotal: number;
  page: number;
  totalPages: number;
  search: string;
  isLoading?: boolean;
  isExporting?: boolean;
  errorMessage?: string | null;
  onSearchChange: (value: string) => void;
  onPageChange: (nextPage: number) => void;
  onDownloadCsv: () => void;
}

/**
 * Queue history log tab matching Figma [ADMIN] Q&A: Log (758:5540) on desktop
 * and a touch-friendly card list on mobile (< md).
 */
export function AdminQaLogView({
  tickets,
  totalFiltered,
  sessionTotal,
  page,
  totalPages,
  search,
  isLoading = false,
  isExporting = false,
  errorMessage = null,
  onSearchChange,
  onPageChange,
  onDownloadCsv,
}: AdminQaLogViewProps) {
  const effectiveTotal = search.trim() ? totalFiltered : sessionTotal;

  return (
    <section
      aria-label="ประวัติคิว และสถานะ"
      className="flex w-full flex-col gap-5 rounded-[16px] border border-dreamy-sky/30 bg-twilight-indigo/20 p-5 backdrop-blur-[2px] sm:gap-6 sm:p-8"
    >
      {/* Panel Header (Figma 777:6871) */}
      <div className="flex w-full flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <h2 className="text-[22px] font-bold leading-[1.2] tracking-[0.48px] text-white sm:text-[32px]">
          ประวัติคิว และสถานะ
        </h2>

        <div className="flex flex-col items-stretch gap-4 sm:flex-row sm:items-center sm:gap-8">
          {/* Terminal-style Pixel Search Bar (Figma 758:6851) */}
          <label className="flex h-[48px] w-full items-center gap-3 bg-deep-ocean px-4 py-2.5 shadow-[0_4px_0_0_var(--color-dreamy-sky),0_-4px_0_0_var(--color-dreamy-sky),4px_0_0_0_var(--color-dreamy-sky),-4px_0_0_0_var(--color-dreamy-sky)] sm:h-[56px] sm:w-[354px] sm:py-3">
            <span
              aria-hidden="true"
              className="shrink-0 font-mono text-[15px] font-light leading-[1.6] text-lotus-pink select-none sm:text-[16px]"
            >
              &gt;_
            </span>
            <input
              type="text"
              inputMode="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="ค้นหา เลขคิวหรือ UserID"
              aria-label="ค้นหา เลขคิวหรือ UserID"
              className="min-w-0 flex-1 bg-transparent text-[15px] font-light leading-[1.6] text-white outline-none placeholder:text-dreamy-sky/50 sm:text-[16px]"
            />
            <Image
              src="/images/admin-qa/search.svg"
              alt=""
              width={24}
              height={24}
              unoptimized
              className="block size-[20px] shrink-0 sm:size-[24px]"
            />
          </label>

          {/* Download CSV Button (Figma 758:6858) */}
          <AdminQaPixelButton
            variant="pink-lg"
            className="w-full sm:w-auto"
            disabled={isExporting || effectiveTotal === 0}
            onClick={onDownloadCsv}
          >
            <Image
              src="/images/admin-qa/download.svg"
              alt=""
              width={20}
              height={20}
              unoptimized
              className="block size-[18px] shrink-0 sm:size-[20px]"
            />
            <span>{isExporting ? "กำลังดาวน์โหลด..." : "ดาวน์โหลด CSV"}</span>
          </AdminQaPixelButton>
        </div>
      </div>

      {/* Queue History: Mobile Cards (< md) + Desktop Table (>= md) */}
      <div className="flex w-full flex-col gap-3 sm:gap-2">
        {/* Mobile Card List (< md) */}
        <div className="flex flex-col gap-2.5 md:hidden">
          {errorMessage ? (
            <div className="rounded-[10px] bg-sapphire-blue px-4 py-6 text-center text-[15px] font-light text-blush-dawn">
              {errorMessage}
            </div>
          ) : isLoading && tickets.length === 0 ? (
            <div className="rounded-[10px] bg-sapphire-blue px-4 py-6 text-center text-[15px] font-light text-dreamy-sky">
              กำลังโหลดประวัติคิว...
            </div>
          ) : tickets.length === 0 ? (
            <div className="rounded-[10px] bg-sapphire-blue px-4 py-6 text-center text-[15px] font-light text-dreamy-sky">
              {search.trim()
                ? `ไม่พบคิวที่ตรงกับ "${search.trim()}"`
                : "ยังไม่มีประวัติคิวในรอบนี้"}
            </div>
          ) : (
            tickets.map((ticket) => {
              const statusKey = ticket.in_grace_zone
                ? "grace"
                : ticket.display_status;
              const statusMeta = STATUS_LABELS[statusKey] ?? {
                label: statusKey,
                className: "text-white",
                badgeClass: "bg-deep-ocean text-white border-white/20",
              };

              return (
                <article
                  key={ticket.id}
                  className="flex flex-col gap-2.5 rounded-[10px] border border-morning-blue/50 bg-sapphire-blue p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-display text-[24px] font-bold leading-none text-white tabular-nums">
                        {formatQueueNumber(ticket.queue_no)}
                      </span>
                      <span
                        title={ticket.user_id}
                        className="font-mono text-[13px] font-light text-dreamy-sky"
                      >
                        {formatShortUserId(ticket.user_id)}
                      </span>
                    </div>

                    <span
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-[12px] font-bold leading-[1.4]",
                        statusMeta.badgeClass,
                      )}
                    >
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 border-t border-morning-blue/40 pt-2">
                    <div className="flex flex-col">
                      <span className="text-[11px] font-bold text-moonlit-lavender">
                        Created
                      </span>
                      <span className="text-[13px] font-light text-white tabular-nums">
                        {formatBangkokTime(ticket.created_at)}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[11px] font-bold text-moonlit-lavender">
                        Called
                      </span>
                      <span className="text-[13px] font-light text-white tabular-nums">
                        {formatBangkokTime(ticket.called_at)}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[11px] font-bold text-moonlit-lavender">
                        Updated
                      </span>
                      <span className="text-[13px] font-light text-white tabular-nums">
                        {formatBangkokTime(ticket.updated_at)}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Desktop 6-Column Table (>= md, Figma 758:5552) */}
        <div className="hidden w-full overflow-x-auto rounded-[8px] md:block">
          <table className="w-full min-w-[720px] table-fixed border-collapse text-left">
            <thead>
              <tr className="h-[40px] bg-deep-ocean">
                <th className="w-[14%] px-3 py-2 text-[14px] font-bold leading-[1.6] text-moonlit-lavender">
                  Queue
                </th>
                <th className="w-[18%] px-3 py-2 text-[14px] font-bold leading-[1.6] text-moonlit-lavender">
                  User ID
                </th>
                <th className="w-[18%] px-3 py-2 text-[14px] font-bold leading-[1.6] text-moonlit-lavender">
                  Status
                </th>
                <th className="w-[16.6%] px-3 py-2 text-[14px] font-bold leading-[1.6] text-moonlit-lavender">
                  Created At
                </th>
                <th className="w-[16.6%] px-3 py-2 text-[14px] font-bold leading-[1.6] text-moonlit-lavender">
                  Called At
                </th>
                <th className="w-[16.8%] px-3 py-2 text-[14px] font-bold leading-[1.6] text-moonlit-lavender">
                  Updated At
                </th>
              </tr>
            </thead>
            <tbody>
              {errorMessage ? (
                <tr className="bg-sapphire-blue">
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-[16px] font-light text-blush-dawn"
                  >
                    {errorMessage}
                  </td>
                </tr>
              ) : isLoading && tickets.length === 0 ? (
                <tr className="bg-sapphire-blue">
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-[16px] font-light text-dreamy-sky"
                  >
                    กำลังโหลดประวัติคิว...
                  </td>
                </tr>
              ) : tickets.length === 0 ? (
                <tr className="bg-sapphire-blue">
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-[16px] font-light text-dreamy-sky"
                  >
                    {search.trim()
                      ? `ไม่พบคิวที่ตรงกับ "${search.trim()}"`
                      : "ยังไม่มีประวัติคิวในรอบนี้"}
                  </td>
                </tr>
              ) : (
                tickets.map((ticket) => {
                  const statusKey =
                    ticket.in_grace_zone ? "grace" : ticket.display_status;
                  const statusMeta = STATUS_LABELS[statusKey] ?? {
                    label: statusKey,
                    className: "text-white",
                    badgeClass: "",
                  };

                  return (
                    <tr
                      key={ticket.id}
                      className="h-[48px] border-b border-morning-blue bg-sapphire-blue transition-colors last:border-b-0 hover:bg-sapphire-blue/85"
                    >
                      <td className="px-3 py-2 text-[16px] font-bold leading-[1.6] text-white tabular-nums">
                        {formatQueueNumber(ticket.queue_no)}
                      </td>
                      <td
                        title={ticket.user_id}
                        className="truncate px-3 py-2 text-[16px] font-light leading-[1.6] text-white"
                      >
                        {formatShortUserId(ticket.user_id)}
                      </td>
                      <td
                        className={cn(
                          "px-3 py-2 text-[16px] font-light leading-[1.6]",
                          statusMeta.className,
                        )}
                      >
                        {statusMeta.label}
                      </td>
                      <td className="px-3 py-2 text-[16px] font-light leading-[1.6] text-white tabular-nums">
                        {formatBangkokTime(ticket.created_at)}
                      </td>
                      <td className="px-3 py-2 text-[16px] font-light leading-[1.6] text-white tabular-nums">
                        {formatBangkokTime(ticket.called_at)}
                      </td>
                      <td className="px-3 py-2 text-[16px] font-light leading-[1.6] text-white tabular-nums">
                        {formatBangkokTime(ticket.updated_at)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer & Pagination (Figma 758:5613) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-[14px] font-light leading-[1.6] text-morning-blue tabular-nums sm:text-[16px]">
            แสดง {tickets.length} จาก {effectiveTotal} รายการ
          </p>

          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                className="cursor-pointer rounded-[8px] border border-dreamy-sky/40 bg-deep-ocean px-3 py-1.5 text-[14px] font-bold text-dreamy-sky transition-colors hover:bg-twilight-indigo disabled:pointer-events-none disabled:opacity-40"
              >
                ก่อนหน้า
              </button>
              <span className="px-2 text-[14px] font-bold text-white tabular-nums">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
                className="cursor-pointer rounded-[8px] border border-dreamy-sky/40 bg-deep-ocean px-3 py-1.5 text-[14px] font-bold text-dreamy-sky transition-colors hover:bg-twilight-indigo disabled:pointer-events-none disabled:opacity-40"
              >
                ถัดไป
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
