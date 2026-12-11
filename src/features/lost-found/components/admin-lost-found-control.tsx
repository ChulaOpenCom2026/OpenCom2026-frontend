"use client";

import { ChevronLeft, ChevronRight, Loader2, ShieldAlert } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { UserAvatarMenu } from "@/components/layout/user-avatar-menu";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { cn } from "@/lib/utils";
import { getLostFoundErrorMessage, useAdminLostFoundTabs } from "../hooks/use-lost-found";
import type { AdminLostFoundItem, LostFoundItemType, LostFoundStatus } from "../types";
import { formatBangkokTimeWithUnit, LOST_FOUND_TABS } from "../utils";
import { AdminCreateItemPanel } from "./admin-create-item-panel";
import {
  AdminCompleteItemModal,
  AdminDoneDetailModal,
  AdminEditItemModal,
  AdminSuccessModal,
  type AdminSuccessModalState,
} from "./admin-lost-found-modals";
import { LostFoundLoadingScreen, LostFoundSpinner } from "./lost-found-loading";

const SEARCH_DEBOUNCE_MS = 300;
const ADMIN_PAGE_SIZE = 10;

function AdminBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden select-none"
    >
      <Image
        src="/images/admin/lost-found-bg.png"
        alt=""
        fill
        priority
        unoptimized
        className="object-cover object-top"
      />
    </div>
  );
}

/**
 * Admin Lost & Found Control Page (`/admin/lost-found`, Figma 777:7663 & 777:8993).
 * Features admin role protection, desktop submarine navbar, Lost/Found/Done management table
 * with search & pagination, Create New Listing panel, and Edit/Close-Case/Success modals.
 */
export function AdminLostFoundControl() {
  const { data: user, isPending: isAuthPending } = useCurrentUser();
  const isAdmin = user?.role === "admin";

  const [activeTab, setActiveTab] = useState<LostFoundStatus>("Lost");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [pageByTab, setPageByTab] = useState<Record<LostFoundStatus, number>>({
    Lost: 1,
    Found: 1,
    Done: 1,
  });

  const [editingItem, setEditingItem] = useState<AdminLostFoundItem | null>(null);
  const [completingItem, setCompletingItem] = useState<AdminLostFoundItem | null>(null);
  const [viewingDoneItem, setViewingDoneItem] = useState<AdminLostFoundItem | null>(null);
  const [successModal, setSuccessModal] = useState<AdminSuccessModalState | null>(null);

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
  const tabQueries = useAdminLostFoundTabs(
    effectiveQuery,
    pageByTab,
    ADMIN_PAGE_SIZE,
    isAdmin,
  );

  if (isAuthPending) {
    return (
      <LostFoundLoadingScreen
        backgroundSrc="/images/admin/lost-found-bg.png"
        label="กำลังตรวจสอบสิทธิ์ Admin..."
      />
    );
  }

  if (!user) {
    return (
      <main className="relative flex min-h-dvh w-full flex-1 flex-col items-center justify-center overflow-clip bg-deep-ocean px-4 py-12 text-white sm:px-6">
        <AdminBackdrop />
        <div className="relative z-20 flex w-full max-w-[420px] flex-col items-center gap-5 rounded-[16px] border border-white/20 bg-deep-midnight/90 px-5 py-8 text-center backdrop-blur-md sm:px-8 sm:py-10">
          <div className="flex size-16 items-center justify-center rounded-full border-2 border-lotus-pink bg-blush-dawn">
            <ShieldAlert className="size-8 text-deep-ocean" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1.5">
            <h1 className="text-[20px] leading-[1.2] font-bold text-white sm:text-[24px]">
              กรุณาเข้าสู่ระบบ Admin
            </h1>
            <p className="text-[14px] leading-[1.6] font-light text-dreamy-sky sm:text-[15px]">
              หน้าจัดการ Lost &amp; Found Control สำหรับ Staff เท่านั้น
            </p>
          </div>
          <Link
            href="/auth"
            className="relative flex h-[48px] w-full cursor-pointer items-center justify-center bg-lotus-pink px-6 text-[16px] font-bold text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-6px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-6px_0_0_var(--color-lotus-pink-shadow)] transition-[filter,transform] hover:brightness-105 active:translate-y-0.5 sm:text-[18px]"
          >
            เข้าสู่ระบบ
          </Link>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="relative flex min-h-dvh w-full flex-1 flex-col items-center justify-center overflow-clip bg-deep-ocean px-4 py-12 text-white sm:px-6">
        <AdminBackdrop />
        <div className="relative z-20 flex w-full max-w-[420px] flex-col items-center gap-5 rounded-[16px] border border-white/20 bg-deep-midnight/90 px-5 py-8 text-center backdrop-blur-md sm:px-8 sm:py-10">
          <div className="flex size-16 items-center justify-center rounded-full border-2 border-lotus-pink bg-blush-dawn">
            <ShieldAlert className="size-8 text-deep-ocean" aria-hidden="true" />
          </div>
          <div className="flex flex-col gap-1.5">
            <h1 className="text-[20px] leading-[1.2] font-bold text-white sm:text-[24px]">
              ไม่มีสิทธิ์เข้าถึงหน้านี้
            </h1>
            <p className="break-words text-[14px] leading-[1.6] font-light text-dreamy-sky sm:text-[15px]">
              บัญชี @{user.username} ไม่มีสิทธิ์ผู้ดูแลระบบ (Admin)
            </p>
          </div>
          <Link
            href="/"
            className="relative flex h-[48px] w-full cursor-pointer items-center justify-center bg-white px-6 text-[16px] font-bold text-deep-ocean shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-6px_0_0_0_var(--color-dreamy-sky),inset_0_-6px_0_0_var(--color-dreamy-sky)] transition-[filter,transform] hover:brightness-105 active:translate-y-0.5 sm:text-[18px]"
          >
            กลับหน้าหลัก
          </Link>
        </div>
      </main>
    );
  }

  const activeQuery = tabQueries[activeTab];
  const rows = activeQuery.data?.items ?? [];
  const pagination = activeQuery.data?.pagination;
  const currentPage = pageByTab[activeTab];
  const totalPages = pagination?.totalPages ?? 1;

  function handleCreated(createdType: LostFoundItemType) {
    const nextTab: LostFoundStatus = createdType === "lost" ? "Lost" : "Found";
    setActiveTab(nextTab);
    setPageByTab((prev) => ({ ...prev, [nextTab]: 1 }));
    setSuccessModal({
      title: "Announcement",
      message: createdType === "lost" ? "ลงประกาศตามหาสำเร็จ" : "ลงประกาศเจอของสำเร็จ",
    });
  }

  function handleEdited() {
    setEditingItem(null);
    setSuccessModal({
      title: "Edit Success",
      message: "แก้ไขข้อมูลสำเร็จ",
    });
  }

  function handleCompleted() {
    setCompletingItem(null);
    setActiveTab("Done");
    setPageByTab((prev) => ({ ...prev, Done: 1 }));
    setSuccessModal({
      title: "Done",
      message: "ปิดเคสเรียบร้อย",
    });
  }

  const timeColumnHeader =
    activeTab === "Lost"
      ? "เวลาที่หาย"
      : activeTab === "Found"
        ? "เวลาที่เจอ"
        : "เวลารับคืน";

  const thirdColumnHeader =
    activeTab === "Lost"
      ? "สถานที่พบล่าสุด"
      : activeTab === "Found"
        ? "รายละเอียด"
        : "ผู้รับคืน";

  return (
    <main className="relative flex min-h-dvh w-full flex-1 flex-col items-center overflow-x-clip bg-deep-ocean text-white max-lg:-mb-28">
      <AdminBackdrop />

      <div className="relative z-20 flex w-full max-w-[1440px] flex-col items-center px-3 pt-5 pb-36 min-[400px]:px-4 sm:px-8 sm:pt-6 lg:px-[120px] lg:pt-[144px] lg:pb-12 xl:pt-[160px]">
        {/* Page Title & Main Two-Column Workspace */}
        <div className="flex w-full max-w-[1200px] flex-col gap-4">
          <div className="flex items-start justify-between gap-2 min-[400px]:items-center min-[400px]:gap-4">
            <h1 className="min-w-0 font-display leading-[1.15] font-bold text-white sm:leading-[1.2]">
              <span className="text-[32px] tracking-[1px] min-[400px]:text-[42px] min-[400px]:tracking-[1.6px] sm:text-[58px] lg:text-[72px] lg:tracking-[2.88px]">
                Lost
              </span>
              <span className="text-[32px] tracking-[1px] text-lotus-pink min-[400px]:text-[42px] min-[400px]:tracking-[1.6px] sm:text-[58px] lg:text-[72px] lg:tracking-[2.88px]">
                &amp;
              </span>
              <span className="text-[32px] tracking-[1px] min-[400px]:text-[42px] min-[400px]:tracking-[1.6px] sm:text-[58px] lg:text-[72px] lg:tracking-[2.88px]">
                Found{" "}
              </span>
              <span className="text-[22px] tracking-[0.4px] min-[400px]:text-[28px] min-[400px]:tracking-[0.6px] sm:text-[40px] lg:text-[48px] lg:tracking-[0.96px]">
                Control
              </span>
            </h1>

            <UserAvatarMenu user={user} className="shrink-0 lg:hidden" />
          </div>

          <div className="flex w-full flex-col items-start justify-between gap-6 lg:flex-row">
            {/* Left Panel: Tabs, Search & Table (Figma 777:8287) */}
            <section
              aria-label="รายการ Lost & Found ทั้งหมด"
              className="flex min-h-[460px] w-full flex-col gap-5 rounded-[16px] border border-white/15 bg-twilight-indigo/25 px-3 py-5 backdrop-blur-[2px] min-[400px]:px-4 sm:min-h-[640px] sm:gap-6 sm:px-6 sm:py-6 lg:min-h-[710px] lg:w-[690px] lg:shrink-0 lg:py-10"
            >
              {/* Tabs + Dark Search Bar Row (Figma 777:8288) */}
              <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-center">
                {/* Category Tabs (Figma 777:8523) */}
                <div
                  role="tablist"
                  aria-label="หมวดหมู่รายการ"
                  className="grid w-full shrink-0 grid-cols-3 gap-2 bg-deep-ocean p-1.5 shadow-[0_4px_0_0_var(--color-sapphire-blue),0_-4px_0_0_var(--color-sapphire-blue),4px_0_0_0_var(--color-sapphire-blue),-4px_0_0_0_var(--color-sapphire-blue)] min-[400px]:gap-3 min-[400px]:p-2 sm:w-[354px] sm:gap-4"
                >
                  {LOST_FOUND_TABS.map((tab) => {
                    const isSelected = activeTab === tab;
                    const count = tabQueries[tab].data?.pagination.total;
                    return (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setActiveTab(tab)}
                        className={cn(
                          "relative flex h-[40px] w-full cursor-pointer items-center justify-center gap-1 overflow-clip px-1 py-1.5 font-bold whitespace-nowrap transition-[background-color,color,box-shadow,transform] duration-200 active:scale-[0.97] min-[400px]:h-[44px] min-[400px]:px-1.5 sm:p-2",
                          isSelected
                            ? "bg-lotus-pink text-deep-ocean shadow-[0_3px_0_0_var(--color-deep-coral),0_-3px_0_0_var(--color-deep-coral),3px_0_0_0_var(--color-deep-coral),-3px_0_0_0_var(--color-deep-coral),inset_0_-3px_0_0_var(--color-lotus-pink-shadow),inset_-3px_0_0_0_var(--color-lotus-pink-shadow)] sm:shadow-[0_4px_0_0_var(--color-deep-coral),0_-4px_0_0_var(--color-deep-coral),4px_0_0_0_var(--color-deep-coral),-4px_0_0_0_var(--color-deep-coral),inset_0_-4px_0_0_var(--color-lotus-pink-shadow),inset_-4px_0_0_0_var(--color-lotus-pink-shadow)]"
                            : "text-white hover:bg-white/10",
                        )}
                      >
                        <span className="text-[14px] leading-[1.2] tracking-[0.1px] min-[400px]:text-[17px] sm:text-[20px]">
                          {tab}
                        </span>
                        {count !== undefined ? (
                          <span className="text-[12px] leading-[1.4] tabular-nums min-[400px]:text-[14px] sm:text-[16px] sm:leading-[1.6]">
                            {count}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>

                {/* Dark Search Bar (Figma 777:8555) */}
                <label className="flex h-[48px] w-full min-w-0 flex-1 items-center gap-2 overflow-clip bg-deep-ocean px-3 py-2.5 shadow-[0_4px_0_0_var(--color-dreamy-sky),0_-4px_0_0_var(--color-dreamy-sky),4px_0_0_0_var(--color-dreamy-sky),-4px_0_0_0_var(--color-dreamy-sky)] focus-within:ring-2 focus-within:ring-lotus-pink sm:h-[56px] sm:px-4 sm:py-3">
                  <span
                    aria-hidden="true"
                    className="shrink-0 text-[15px] leading-[1.6] font-light text-lotus-pink sm:text-[16px]"
                  >
                    &gt;_
                  </span>
                  <input
                    type="search"
                    value={query}
                    maxLength={100}
                    onChange={(e) => {
                      const val = e.target.value;
                      setQuery(val);
                      if (!val.trim()) {
                        setPageByTab({ Lost: 1, Found: 1, Done: 1 });
                      }
                    }}
                    placeholder="ค้นหาชื่อของหรือสถานที่..."
                    aria-label="ค้นหารายการ Lost & Found"
                    className="w-full min-w-0 bg-transparent text-[16px] leading-[1.6] font-light text-white placeholder:text-[14px] placeholder:text-dreamy-sky/50 focus:outline-none sm:placeholder:text-[16px]"
                  />
                  {activeQuery.isFetching && effectiveQuery ? (
                    <Loader2
                      aria-hidden="true"
                      className="size-5 shrink-0 animate-spin text-dreamy-sky motion-reduce:animate-none sm:size-6"
                    />
                  ) : (
                    <Image
                      src="/images/admin/search-sky.svg"
                      alt=""
                      width={24}
                      height={24}
                      unoptimized
                      className="block size-5 shrink-0 sm:size-6"
                    />
                  )}
                </label>
              </div>

              {/* Items List: Mobile Cards (< sm) + Desktop Table (>= sm) (Figma 777:8307) */}
              <div className="flex min-h-0 flex-1 flex-col justify-between gap-4">
                {activeQuery.isPending && !activeQuery.data ? (
                  <div className="flex min-h-[260px] w-full items-center justify-center rounded-[8px] bg-deep-ocean/50 sm:min-h-[340px]">
                    <LostFoundSpinner label="กำลังโหลดรายการ Lost & Found..." />
                  </div>
                ) : activeQuery.isError && !activeQuery.data ? (
                  <div className="flex min-h-[240px] w-full flex-col items-center justify-center gap-3 rounded-[8px] bg-deep-ocean/75 px-4 py-8 text-center sm:min-h-[300px] sm:px-6 sm:py-10">
                    <p className="text-[15px] font-bold text-white sm:text-[16px]">
                      {getLostFoundErrorMessage(activeQuery.error)}
                    </p>
                    <button
                      type="button"
                      onClick={() => void activeQuery.refetch()}
                      className="relative flex h-[40px] cursor-pointer items-center justify-center bg-azure-blue px-5 text-[14px] font-bold text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean)] transition-[filter] hover:brightness-110"
                    >
                      ลองใหม่อีกครั้ง
                    </button>
                  </div>
                ) : rows.length === 0 ? (
                  <div className="flex min-h-[240px] w-full flex-col items-center justify-center gap-1 rounded-[8px] bg-deep-ocean/60 px-4 py-8 text-center sm:min-h-[300px] sm:px-6 sm:py-10">
                    <p className="text-[16px] font-bold text-white sm:text-[18px]">
                      {effectiveQuery
                        ? "ไม่พบรายการที่ตรงกับคำค้นหา"
                        : `ยังไม่มีรายการในหมวด ${activeTab}`}
                    </p>
                    <p className="text-[13px] font-light text-dreamy-sky sm:text-[14px]">
                      {effectiveQuery
                        ? "ลองค้นหาด้วยคำอื่นหรือสลับแท็บดูนะ"
                        : "สามารถเพิ่มประกาศใหม่ได้ที่ฟอร์มเพิ่มประกาศ"}
                    </p>
                  </div>
                ) : (
                  <div
                    className={cn(
                      "w-full transition-opacity duration-200",
                      activeQuery.isPlaceholderData && activeQuery.isFetching && "opacity-70",
                    )}
                  >
                    {/* Mobile Card List (< sm) */}
                    <div className="flex flex-col gap-3 sm:hidden">
                      {rows.map((item) => {
                        const timeText = formatBangkokTimeWithUnit(
                          activeTab === "Done"
                            ? (item.completed_at ?? item.occurred_at)
                            : item.occurred_at,
                        );

                        const thirdColText =
                          activeTab === "Lost"
                            ? (item.location ?? "-")
                            : activeTab === "Found"
                              ? (item.description ?? "รอเจ้าของมารับ")
                              : item.claimer_type === "participant"
                                ? `@${item.claimer_username ?? "-"}`
                                : [item.claimer_name, item.claimer_phone]
                                    .filter(Boolean)
                                    .join(" · ") || "-";

                        return (
                          <article
                            key={item.id}
                            className="flex flex-col gap-2.5 rounded-[10px] border border-morning-blue/50 bg-sapphire-blue p-3 text-white"
                          >
                            <div className="flex items-start gap-2.5">
                              {item.image_url ? (
                                <div className="relative size-11 shrink-0 overflow-hidden rounded-[6px] bg-deep-ocean">
                                  <Image
                                    src={item.image_url}
                                    alt=""
                                    fill
                                    unoptimized
                                    className="object-cover"
                                  />
                                </div>
                              ) : null}
                              <div className="min-w-0 flex-1">
                                <p className="line-clamp-2 text-[15px] leading-[1.35] font-bold break-words text-white">
                                  {item.name}
                                </p>
                                {item.reporter_nickname || item.reporter_phone ? (
                                  <p className="mt-0.5 truncate text-[12px] font-light text-dreamy-sky">
                                    {item.reporter_nickname ?? "-"}
                                    {item.reporter_phone ? ` · ${item.reporter_phone}` : ""}
                                  </p>
                                ) : null}
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 border-t border-morning-blue/40 pt-2 text-[13px]">
                              <div className="flex min-w-0 flex-col">
                                <span className="text-[11px] font-bold text-moonlit-lavender">
                                  {timeColumnHeader}
                                </span>
                                <span className="font-light whitespace-nowrap text-white tabular-nums">
                                  {timeText}
                                </span>
                              </div>
                              <div className="flex min-w-0 flex-col">
                                <span className="text-[11px] font-bold text-moonlit-lavender">
                                  {thirdColumnHeader}
                                </span>
                                <span className="line-clamp-2 font-light break-words text-white">
                                  {thirdColText}
                                </span>
                              </div>
                            </div>

                            <div className="pt-1">
                              {activeTab === "Done" ? (
                                <button
                                  type="button"
                                  onClick={() => setViewingDoneItem(item)}
                                  className="relative flex h-[38px] w-full cursor-pointer items-center justify-center bg-white px-4 text-[14px] leading-[1.6] font-bold whitespace-nowrap text-deep-ocean shadow-[0_3px_0_0_var(--color-deep-ocean),0_-3px_0_0_var(--color-deep-ocean),3px_0_0_0_var(--color-deep-ocean),-3px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-dreamy-sky),inset_0_-4px_0_0_var(--color-dreamy-sky)] transition-[transform,filter] duration-150 hover:brightness-105 active:translate-y-0.5"
                                >
                                  ดูข้อมูล
                                </button>
                              ) : (
                                <div className="grid grid-cols-2 gap-3">
                                  <button
                                    type="button"
                                    onClick={() => setEditingItem(item)}
                                    className="relative flex h-[38px] w-full cursor-pointer items-center justify-center bg-white px-3 text-[14px] leading-[1.6] font-bold whitespace-nowrap text-deep-ocean shadow-[0_3px_0_0_var(--color-deep-ocean),0_-3px_0_0_var(--color-deep-ocean),3px_0_0_0_var(--color-deep-ocean),-3px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-dreamy-sky),inset_0_-4px_0_0_var(--color-dreamy-sky)] transition-[transform,filter] duration-150 hover:brightness-105 active:translate-y-0.5"
                                  >
                                    แก้ไข
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setCompletingItem(item)}
                                    className="relative flex h-[38px] w-full cursor-pointer items-center justify-center bg-lotus-pink px-3 text-[14px] leading-[1.6] font-bold whitespace-nowrap text-white shadow-[0_3px_0_0_var(--color-deep-ocean),0_-3px_0_0_var(--color-deep-ocean),3px_0_0_0_var(--color-deep-ocean),-3px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-4px_0_0_var(--color-lotus-pink-shadow)] transition-[transform,filter] duration-150 hover:brightness-105 active:translate-y-0.5"
                                  >
                                    ปิดเคส
                                  </button>
                                </div>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>

                    {/* Desktop Table (>= sm) */}
                    <div className="hidden w-full overflow-x-auto rounded-[8px] sm:block">
                      <table className="w-full min-w-[560px] border-collapse text-left">
                        <thead>
                          <tr className="h-[40px] bg-deep-ocean text-[14px] leading-[1.6] font-bold text-moonlit-lavender">
                            <th className="w-[34%] px-3 py-2">ชื่อ/ลักษณะ</th>
                            <th className="w-[15%] px-2 py-2 whitespace-nowrap">
                              {timeColumnHeader}
                            </th>
                            <th className="w-[22%] px-2 py-2">{thirdColumnHeader}</th>
                            <th className="w-[29%] px-3 py-2 text-center">
                              <span className="sr-only">การจัดการ</span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {rows.map((item) => {
                            const timeText = formatBangkokTimeWithUnit(
                              activeTab === "Done"
                                ? (item.completed_at ?? item.occurred_at)
                                : item.occurred_at,
                            );

                            const thirdColText =
                              activeTab === "Lost"
                                ? (item.location ?? "-")
                                : activeTab === "Found"
                                  ? (item.description ?? "รอเจ้าของมารับ")
                                  : item.claimer_type === "participant"
                                    ? `@${item.claimer_username ?? "-"}`
                                    : [item.claimer_name, item.claimer_phone]
                                        .filter(Boolean)
                                        .join(" · ") || "-";

                            return (
                              <tr
                                key={item.id}
                                className="min-h-[56px] border-b border-morning-blue bg-sapphire-blue text-[15px] leading-[1.5] text-white last:border-b-0"
                              >
                                <td className="px-3 py-2.5 align-middle">
                                  <div className="flex items-center gap-2.5">
                                    {item.image_url ? (
                                      <div className="relative size-9 shrink-0 overflow-hidden rounded-[4px] bg-deep-ocean">
                                        <Image
                                          src={item.image_url}
                                          alt=""
                                          fill
                                          unoptimized
                                          className="object-cover"
                                        />
                                      </div>
                                    ) : null}
                                    <div className="min-w-0">
                                      <p className="line-clamp-1 text-[16px] font-bold text-white">
                                        {item.name}
                                      </p>
                                      {item.reporter_nickname || item.reporter_phone ? (
                                        <p className="truncate text-[12px] font-light text-dreamy-sky">
                                          {item.reporter_nickname ?? "-"}
                                          {item.reporter_phone ? ` · ${item.reporter_phone}` : ""}
                                        </p>
                                      ) : null}
                                    </div>
                                  </div>
                                </td>

                                <td className="px-2 py-2.5 align-middle font-light whitespace-nowrap">
                                  {timeText}
                                </td>

                                <td className="px-2 py-2.5 align-middle font-light">
                                  <span className="line-clamp-2 break-words">{thirdColText}</span>
                                </td>

                                <td className="px-3 py-2.5 align-middle">
                                  {activeTab === "Done" ? (
                                    <div className="flex items-center justify-center">
                                      <button
                                        type="button"
                                        onClick={() => setViewingDoneItem(item)}
                                        className="relative flex h-[38px] cursor-pointer items-center justify-center bg-white px-4 text-[14px] leading-[1.6] font-bold whitespace-nowrap text-deep-ocean shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-dreamy-sky),inset_0_-4px_0_0_var(--color-dreamy-sky)] transition-[transform,filter] duration-150 hover:brightness-105 active:translate-y-0.5"
                                      >
                                        ดูข้อมูล
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center justify-center gap-3">
                                      <button
                                        type="button"
                                        onClick={() => setEditingItem(item)}
                                        className="relative flex h-[38px] cursor-pointer items-center justify-center bg-white px-4 text-[14px] leading-[1.6] font-bold whitespace-nowrap text-deep-ocean shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-dreamy-sky),inset_0_-4px_0_0_var(--color-dreamy-sky)] transition-[transform,filter] duration-150 hover:brightness-105 active:translate-y-0.5"
                                      >
                                        แก้ไข
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setCompletingItem(item)}
                                        className="relative flex h-[38px] cursor-pointer items-center justify-center bg-lotus-pink px-4 text-[14px] leading-[1.6] font-bold whitespace-nowrap text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-4px_0_0_var(--color-lotus-pink-shadow)] transition-[transform,filter] duration-150 hover:brightness-105 active:translate-y-0.5"
                                      >
                                        ปิดเคส
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Pagination Bar */}
                {totalPages > 1 ? (
                  <div className="flex flex-col gap-2 pt-1 text-[13px] text-dreamy-sky sm:flex-row sm:items-center sm:justify-between sm:text-[14px]">
                    <span className="text-center sm:text-left">
                      หน้า {currentPage} / {totalPages} (ทั้งหมด {pagination?.total ?? 0} รายการ)
                    </span>
                    <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                      <button
                        type="button"
                        disabled={currentPage <= 1 || activeQuery.isFetching}
                        onClick={() =>
                          setPageByTab((prev) => ({
                            ...prev,
                            [activeTab]: Math.max(1, prev[activeTab] - 1),
                          }))
                        }
                        aria-label="หน้าก่อนหน้า"
                        className="inline-flex h-[36px] cursor-pointer items-center justify-center gap-1 rounded-[4px] bg-deep-ocean px-3 font-bold text-white transition-colors hover:bg-azure-blue disabled:cursor-not-allowed disabled:opacity-45 sm:h-[34px]"
                      >
                        <ChevronLeft className="size-4" aria-hidden="true" />
                        <span>ก่อนหน้า</span>
                      </button>
                      <button
                        type="button"
                        disabled={currentPage >= totalPages || activeQuery.isFetching}
                        onClick={() =>
                          setPageByTab((prev) => ({
                            ...prev,
                            [activeTab]: Math.min(totalPages, prev[activeTab] + 1),
                          }))
                        }
                        aria-label="หน้าถัดไป"
                        className="inline-flex h-[36px] cursor-pointer items-center justify-center gap-1 rounded-[4px] bg-deep-ocean px-3 font-bold text-white transition-colors hover:bg-azure-blue disabled:cursor-not-allowed disabled:opacity-45 sm:h-[34px]"
                      >
                        <span>ถัดไป</span>
                        <ChevronRight className="size-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </section>

            {/* Right Panel: Create New Listing Form (Figma 777:8434 / 777:9065) */}
            <AdminCreateItemPanel onCreated={handleCreated} />
          </div>
        </div>
      </div>

      {/* Modals */}
      <AdminEditItemModal
        item={editingItem}
        onClose={() => setEditingItem(null)}
        onSaved={handleEdited}
        onDeleted={() => setEditingItem(null)}
      />

      <AdminCompleteItemModal
        item={completingItem}
        onClose={() => setCompletingItem(null)}
        onCompleted={handleCompleted}
      />

      <AdminDoneDetailModal
        item={viewingDoneItem}
        onClose={() => setViewingDoneItem(null)}
        onDeleted={() => setViewingDoneItem(null)}
      />

      <AdminSuccessModal
        modal={successModal}
        onClose={() => setSuccessModal(null)}
      />
    </main>
  );
}
