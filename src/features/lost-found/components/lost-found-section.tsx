"use client";

import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  IN_DEVELOPMENT_PAGE_META,
  IN_DEVELOPMENT_PAGES,
} from "@/components/page/in-development-page/const";
import { cn } from "@/lib/utils";
import { getLostFoundErrorMessage, useLostFoundTabs } from "../hooks/use-lost-found";
import type { LostFoundStatus } from "../types";
import { LOST_FOUND_TABS } from "../utils";
import { LostFoundSpinner } from "./lost-found-loading";
import { LostFoundCard } from "./lost-found-post-card";

const ITEMS_PER_PAGE = 4;
const SEARCH_DEBOUNCE_MS = 300;

type PaginationItem = number | "ellipsis-start" | "ellipsis-end";

function getPaginationItems(currentPage: number, totalPages: number): PaginationItem[] {
  if (totalPages <= 6) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 3) {
    return [1, 2, 3, 4, "ellipsis-end", totalPages];
  }

  if (currentPage >= totalPages - 2) {
    return [
      1,
      "ellipsis-start",
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    "ellipsis-start",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis-end",
    totalPages,
  ];
}

export interface LostFoundSectionProps {
  id?: string;
  /** Element ID to smoothly scroll to when pressing "ติดต่อ Staff" (Figma note 611:5647). */
  contactSectionId?: string;
  className?: string;
}

function LostFoundInDevelopmentSection({
  id = "lost-found-section",
  className,
}: {
  id?: string;
  className?: string;
}) {
  const meta = IN_DEVELOPMENT_PAGE_META.lostFound;

  return (
    <section
      id={id}
      aria-labelledby="home-lost-found-heading"
      className={cn(
        "flex w-full max-w-[402px] scroll-mt-24 animate-[home-section-enter_560ms_cubic-bezier(0.22,1,0.36,1)_160ms_both] flex-col items-start gap-6 px-6 lg:scroll-mt-32 xl:scroll-mt-36 motion-reduce:animate-none",
        className,
      )}
    >
      <h2
        id="home-lost-found-heading"
        className="w-full font-display text-[40px] leading-[1.2] font-bold tracking-[0.6px] text-white"
      >
        <span>Lost </span>
        <span className="text-lotus-pink">&amp;</span>
        <span> Found</span>
      </h2>

      <div className="flex w-full flex-col items-center gap-4 rounded-[8px] bg-deep-midnight px-6 py-6 text-center text-white">
        <div className="flex size-14 items-center justify-center rounded-full border-2 border-lotus-pink bg-blush-dawn">
          <Image
            src={meta.iconSrc}
            alt=""
            width={28}
            height={28}
            unoptimized
            className="block shrink-0"
          />
        </div>
        <div className="flex flex-col items-center gap-1">
          <p className="text-[20px] leading-[1.2] font-bold tracking-[0.24px] text-white">
            กำลังพัฒนาฟีเจอร์นี้
          </p>
          <p className="text-[14px] leading-[1.6] font-bold text-dreamy-sky">
            พบกันวันที่ <time dateTime="2026-12-12T09:00:00+07:00">12 ธันวาคม 2026</time>
          </p>
        </div>
        <p className="text-[16px] leading-[1.6] font-light text-white/90">{meta.description}</p>
      </div>
    </section>
  );
}

/**
 * Lost & Found Section on Home (Figma 588:4041).
 * Includes staff notice banner (scrolls to Contact), Blush Dawn search bar,
 * Lost/Found/Done tabs with live counts from the backend, and a 2-column card grid.
 */
export function LostFoundSection(props: LostFoundSectionProps) {
  if (IN_DEVELOPMENT_PAGES.lostFound) {
    return <LostFoundInDevelopmentSection id={props.id} className={props.className} />;
  }

  return <LostFoundSectionContent {...props} />;
}

function LostFoundSectionContent({
  id = "lost-found-section",
  contactSectionId = "contact-section",
  className,
}: LostFoundSectionProps) {
  const [activeTab, setActiveTab] = useState<LostFoundStatus>("Lost");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [pageByTab, setPageByTab] = useState<Record<LostFoundStatus, number>>({
    Lost: 1,
    Found: 1,
    Done: 1,
  });

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      return;
    }

    const timerId = window.setTimeout(() => {
      setDebouncedQuery(trimmed);
      setPageByTab({ Lost: 1, Found: 1, Done: 1 });
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timerId);
  }, [query]);

  const effectiveQuery = query.trim() ? debouncedQuery : "";
  const tabQueries = useLostFoundTabs(effectiveQuery, pageByTab, ITEMS_PER_PAGE);
  const activeQuery = tabQueries[activeTab];
  const visibleItems = activeQuery.data?.items ?? [];
  const activePagination = activeQuery.data?.pagination;
  const currentPage = pageByTab[activeTab];
  const totalPages = activePagination?.totalPages ?? 0;
  const paginationItems = totalPages > 1 ? getPaginationItems(currentPage, totalPages) : [];

  useEffect(() => {
    if (
      activeQuery.isPlaceholderData ||
      !activePagination ||
      activePagination.totalPages <= 0 ||
      currentPage <= activePagination.totalPages
    ) {
      return;
    }

    const timerId = window.setTimeout(() => {
      setPageByTab((prev) => ({
        ...prev,
        [activeTab]: activePagination.totalPages,
      }));
    }, 0);

    return () => window.clearTimeout(timerId);
  }, [activePagination, activeQuery.isPlaceholderData, activeTab, currentPage]);

  function handleScrollToContact() {
    const target = document.getElementById(contactSectionId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function handlePageChange(nextPage: number) {
    const clampedPage = Math.max(1, Math.min(totalPages || 1, nextPage));
    setPageByTab((prev) => ({
      ...prev,
      [activeTab]: clampedPage,
    }));
  }

  return (
    <section
      id={id}
      aria-labelledby="home-lost-found-heading"
      className={cn(
        "flex w-full max-w-[402px] scroll-mt-24 animate-[home-section-enter_560ms_cubic-bezier(0.22,1,0.36,1)_160ms_both] flex-col items-start gap-6 px-6 lg:scroll-mt-32 xl:scroll-mt-36 motion-reduce:animate-none",
        className,
      )}
    >
      <h2
        id="home-lost-found-heading"
        className="w-full font-display text-[40px] leading-[1.2] font-bold tracking-[0.6px] text-white"
      >
        <span>Lost </span>
        <span className="text-lotus-pink">&amp;</span>
        <span> Found</span>
      </h2>

      {/* Lost & Found Notice Banner (Figma 588:4012) */}
      <div className="flex w-full items-center justify-between gap-3 bg-twilight-indigo px-4 py-2 shadow-[0_4px_0_0_var(--color-deep-midnight),0_-4px_0_0_var(--color-deep-midnight),4px_0_0_0_var(--color-deep-midnight),-4px_0_0_0_var(--color-deep-midnight)]">
        <div className="min-w-0 flex-1 text-white">
          <p className="text-[16px] leading-[1.6] font-bold">
            ทำของหายหรือเก็บของได้ แจ้ง Staff ได้ทันที
          </p>
          <p className="text-[14px] leading-[1.6] font-light">(Instagram/Facebook)</p>
        </div>

        <button
          type="button"
          onClick={handleScrollToContact}
          className="relative flex h-[40px] shrink-0 cursor-pointer items-center justify-center bg-lotus-pink px-4 py-2 text-[14px] leading-[1.6] font-bold whitespace-nowrap text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-4px_0_0_var(--color-lotus-pink-shadow)] transition-[transform,filter] duration-150 hover:brightness-105 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none"
        >
          ติดต่อ Staff
        </button>
      </div>

      {/* Search Bar (Figma 380:4595 — Color=Blush Dawn) */}
      <label className="flex h-[48px] w-full items-center gap-3 overflow-clip bg-blush-dawn px-4 py-2 shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean)] focus-within:ring-2 focus-within:ring-lotus-pink">
        <span className="flex min-w-0 flex-1 items-center gap-2 text-[16px] leading-[1.6] font-light">
          <span aria-hidden="true" className="shrink-0 whitespace-nowrap text-lotus-pink">
            &gt;_
          </span>
          <input
            type="search"
            value={query}
            maxLength={100}
            onChange={(event) => {
              const nextValue = event.target.value;
              setQuery(nextValue);
              if (!nextValue.trim()) {
                setDebouncedQuery("");
                setPageByTab({ Lost: 1, Found: 1, Done: 1 });
              }
            }}
            placeholder="ค้นหาของ เช่น กุญแจ กระเป๋า"
            aria-label="ค้นหาสิ่งของใน Lost & Found"
            className="w-full min-w-0 bg-transparent text-[16px] leading-[1.6] font-light text-deep-ocean placeholder:text-deep-ocean/50 focus:outline-none"
          />
        </span>
        {activeQuery.isFetching && effectiveQuery ? (
          <Loader2
            aria-hidden="true"
            className="size-6 shrink-0 animate-spin text-deep-ocean motion-reduce:animate-none"
          />
        ) : (
          <Image
            src="/images/lost-found/search.svg"
            alt=""
            width={24}
            height={24}
            unoptimized
            className="block shrink-0"
          />
        )}
      </label>

      {/* Category Tabs (Figma 601:3238 + Tab 601:3214) */}
      <div
        role="tablist"
        aria-label="หมวดหมู่ Lost & Found"
        className="grid w-full grid-cols-3 gap-4 bg-deep-ocean p-2 shadow-[0_4px_0_0_var(--color-sapphire-blue),0_-4px_0_0_var(--color-sapphire-blue),4px_0_0_0_var(--color-sapphire-blue),-4px_0_0_0_var(--color-sapphire-blue)]"
      >
        {LOST_FOUND_TABS.map((tab) => {
          const isSelected = activeTab === tab;
          const totalCount = tabQueries[tab].data?.pagination.total;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "relative flex h-[44px] w-full cursor-pointer items-center justify-center gap-1 overflow-clip p-2 font-bold whitespace-nowrap transition-[background-color,color,box-shadow,transform] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none",
                isSelected
                  ? "bg-lotus-pink text-deep-ocean shadow-[0_4px_0_0_var(--color-deep-coral),0_-4px_0_0_var(--color-deep-coral),4px_0_0_0_var(--color-deep-coral),-4px_0_0_0_var(--color-deep-coral),inset_0_-4px_0_0_var(--color-lotus-pink-shadow),inset_-4px_0_0_0_var(--color-lotus-pink-shadow)]"
                  : "text-white hover:bg-white/10",
              )}
            >
              <span className="text-[20px] leading-[1.2] tracking-[0.1px]">{tab}</span>
              {totalCount !== undefined ? (
                <span className="text-[16px] leading-[1.6] tabular-nums">{totalCount}</span>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Lost & Found Cards Grid (Figma 588:3961) */}
      {activeQuery.isPending && !activeQuery.data ? (
        <div className="flex min-h-[220px] w-full items-center justify-center">
          <LostFoundSpinner label="กำลังโหลดรายการ Lost & Found..." />
        </div>
      ) : activeQuery.isError && !activeQuery.data ? (
        <div
          role="tabpanel"
          aria-label={`รายการ ${activeTab}`}
          className="flex w-full flex-col items-center justify-center gap-3 rounded-[4px] bg-deep-midnight/75 px-4 py-8 text-center text-white"
        >
          <p className="text-[16px] leading-[1.6] font-bold text-white">
            {getLostFoundErrorMessage(activeQuery.error)}
          </p>
          <button
            type="button"
            onClick={() => void activeQuery.refetch()}
            className="relative flex h-[40px] cursor-pointer items-center justify-center bg-azure-blue px-5 py-2 text-[14px] leading-[1.6] font-bold text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-twilight-indigo),inset_0_-4px_0_0_var(--color-twilight-indigo)] transition-[filter,transform] duration-150 hover:brightness-105 active:translate-y-0.5"
          >
            ลองใหม่อีกครั้ง
          </button>
        </div>
      ) : visibleItems.length > 0 ? (
        <div
          key={activeTab}
          role="tabpanel"
          aria-label={`รายการ ${activeTab}`}
          className={cn(
            "flex w-full flex-col gap-4 transition-opacity duration-200",
            activeQuery.isPlaceholderData && activeQuery.isFetching && "opacity-70",
          )}
        >
          <div className="grid w-full grid-cols-2 gap-4">
            {visibleItems.map((item, idx) => (
              <div
                key={item.id}
                style={{ animationDelay: `${Math.min(idx, 8) * 55}ms` }}
                className="animate-[home-card-enter_380ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none"
              >
                <LostFoundCard item={item} />
              </div>
            ))}
          </div>

          {totalPages > 1 ? (
            <nav
              aria-label="เปลี่ยนหน้า Lost & Found"
              className="flex w-full flex-wrap items-center justify-center gap-2 pt-2"
            >
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => handlePageChange(currentPage - 1)}
                aria-label="หน้าก่อนหน้า"
                className="relative flex h-[34px] min-w-[30px] cursor-pointer items-center justify-center bg-deep-ocean px-1.5 text-white shadow-[0_3px_0_0_var(--color-sapphire-blue),0_-3px_0_0_var(--color-sapphire-blue),3px_0_0_0_var(--color-sapphire-blue),-3px_0_0_0_var(--color-sapphire-blue)] transition-[background-color,transform] duration-150 hover:bg-twilight-indigo active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-deep-ocean disabled:active:translate-y-0 motion-reduce:transition-none"
              >
                <ChevronLeft className="size-4" aria-hidden="true" />
              </button>

              {paginationItems.map((item) => {
                if (typeof item !== "number") {
                  return (
                    <span
                      key={item}
                      aria-hidden="true"
                      className="flex h-[34px] min-w-[14px] items-center justify-center text-[14px] font-bold text-dreamy-sky select-none"
                    >
                      &hellip;
                    </span>
                  );
                }

                const isCurrent = item === currentPage;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => handlePageChange(item)}
                    aria-label={`หน้า ${item}`}
                    aria-current={isCurrent ? "page" : undefined}
                    className={cn(
                      "relative flex h-[34px] min-w-[30px] cursor-pointer items-center justify-center px-1.5 text-[14px] leading-none font-bold tabular-nums transition-[background-color,color,box-shadow,transform] duration-150 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none",
                      isCurrent
                        ? "bg-lotus-pink text-deep-ocean shadow-[0_3px_0_0_var(--color-deep-coral),0_-3px_0_0_var(--color-deep-coral),3px_0_0_0_var(--color-deep-coral),-3px_0_0_0_var(--color-deep-coral),inset_-3px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-3px_0_0_var(--color-lotus-pink-shadow)]"
                        : "bg-deep-ocean text-white shadow-[0_3px_0_0_var(--color-sapphire-blue),0_-3px_0_0_var(--color-sapphire-blue),3px_0_0_0_var(--color-sapphire-blue),-3px_0_0_0_var(--color-sapphire-blue)] hover:bg-twilight-indigo",
                    )}
                  >
                    {item}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                aria-label="หน้าถัดไป"
                className="relative flex h-[34px] min-w-[30px] cursor-pointer items-center justify-center bg-deep-ocean px-1.5 text-white shadow-[0_3px_0_0_var(--color-sapphire-blue),0_-3px_0_0_var(--color-sapphire-blue),3px_0_0_0_var(--color-sapphire-blue),-3px_0_0_0_var(--color-sapphire-blue)] transition-[background-color,transform] duration-150 hover:bg-twilight-indigo active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-deep-ocean disabled:active:translate-y-0 motion-reduce:transition-none"
              >
                <ChevronRight className="size-4" aria-hidden="true" />
              </button>
            </nav>
          ) : null}
        </div>
      ) : (
        <div
          key={`${activeTab}-empty`}
          role="tabpanel"
          aria-label={`รายการ ${activeTab}`}
          className="flex w-full animate-[home-card-enter_320ms_cubic-bezier(0.22,1,0.36,1)_both] flex-col items-center justify-center rounded-[4px] bg-deep-midnight/70 px-4 py-8 text-center text-white/80 motion-reduce:animate-none"
        >
          <p className="text-[16px] leading-[1.6] font-bold text-white">
            {effectiveQuery ? "ไม่พบรายการที่ตรงกับคำค้นหา" : "ยังไม่มีรายการในหมวดหมู่นี้"}
          </p>
          <p className="mt-1 text-[14px] leading-[1.6] font-light text-dreamy-sky">
            {effectiveQuery
              ? "ลองเปลี่ยนคำค้นหาหรือสลับหมวดหมู่ดูนะ"
              : "หากทำของหายหรือเก็บของได้ สามารถติดต่อ Staff ได้เลย"}
          </p>
        </div>
      )}
    </section>
  );
}
