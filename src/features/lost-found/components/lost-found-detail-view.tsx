"use client";

import Image from "next/image";
import Link from "next/link";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { TopBar } from "@/features/landing/components/top-bar";
import { ApiError } from "@/lib/api";
import { getLostFoundErrorMessage, useLostFoundItem } from "../hooks/use-lost-found";
import { getLostFoundDetailBadgeLabel, getLostFoundTimeLabel } from "../utils";
import { LostFoundSpinner } from "./lost-found-loading";

export interface LostFoundDetailViewProps {
  itemId: string;
}

function DetailBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <Image
        src="/images/lost-found/detail-bg.png"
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
 * Lost & Found Detail Screen (Figma 691:14244 / 697:14418 — `[GUEST/USER] Home - L&F Detail`).
 * Displays the item photo, title, status badge ("กำลังตามหา" / "รอเจ้าของมารับ" / "เจอเจ้าของแล้ว"),
 * Bangkok time, location, optional description, and a "ติดต่อ Staff" CTA navigating to Home's Contact section.
 */
export function LostFoundDetailView({ itemId }: LostFoundDetailViewProps) {
  const { data: user } = useCurrentUser();
  const { data: item, isPending, isError, error, refetch } = useLostFoundItem(itemId);

  const isLoggedIn = Boolean(user);
  const homeHref = isLoggedIn ? "/" : "/?view=home";
  const contactHref = isLoggedIn ? "/#contact-section" : "/?view=home#contact-section";

  const isNotFound = error instanceof ApiError && (error.status === 404 || error.status === 400);

  return (
    <main className="relative flex min-h-dvh w-full flex-1 flex-col items-center overflow-clip bg-deep-ocean text-white">
      <DetailBackdrop />

      <div className="relative z-20 flex w-full flex-col items-center gap-6 pb-12">
        <TopBar
          user={user}
          time={isLoggedIn ? "Back" : "Guest"}
          backHref={homeHref}
          sticky
        />

        {isPending && !item ? (
          <div className="flex min-h-[55dvh] w-full max-w-[402px] items-center justify-center px-6">
            <LostFoundSpinner label="กำลังโหลดรายละเอียดสิ่งของ..." />
          </div>
        ) : isError || !item ? (
          <section className="flex w-full max-w-[402px] flex-col items-center gap-6 px-6 pt-6 text-center">
            <div className="flex w-full flex-col items-center gap-3 rounded-[8px] bg-deep-midnight/80 px-6 py-8 shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean)]">
              <div className="flex size-14 items-center justify-center rounded-full border-2 border-lotus-pink bg-blush-dawn">
                <Image
                  src="/images/lost-found/search.svg"
                  alt=""
                  width={26}
                  height={26}
                  unoptimized
                  className="block shrink-0"
                />
              </div>
              <h1 className="text-[24px] leading-[1.2] font-bold tracking-[0.24px] text-white">
                {isNotFound ? "ไม่พบรายการนี้" : "เกิดข้อผิดพลาด"}
              </h1>
              <p className="text-[16px] leading-[1.6] font-light text-white/85">
                {getLostFoundErrorMessage(error)}
              </p>

              <div className="mt-2 flex w-full flex-col gap-3">
                {!isNotFound ? (
                  <button
                    type="button"
                    onClick={() => void refetch()}
                    className="relative flex h-12 w-full cursor-pointer items-center justify-center bg-azure-blue px-6 py-3 text-[16px] leading-[1.2] font-bold text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-6px_0_0_0_var(--color-twilight-indigo),inset_0_-6px_0_0_var(--color-twilight-indigo)] transition-[filter,transform] duration-150 hover:brightness-105 active:translate-y-0.5"
                  >
                    ลองใหม่อีกครั้ง
                  </button>
                ) : null}

                <Link
                  href={homeHref}
                  className="relative flex h-12 w-full cursor-pointer items-center justify-center bg-lotus-pink px-6 py-3 text-[16px] leading-[1.2] font-bold text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-6px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-6px_0_0_var(--color-lotus-pink-shadow)] transition-[filter,transform] duration-150 hover:brightness-105 active:translate-y-0.5"
                >
                  กลับหน้าหลัก
                </Link>
              </div>
            </div>
          </section>
        ) : (
          <article className="flex w-full max-w-[402px] animate-[home-section-enter_440ms_cubic-bezier(0.22,1,0.36,1)_both] flex-col items-center gap-6 px-6 motion-reduce:animate-none">
            <div className="flex w-full flex-col items-center gap-4">
              {/* Square item photo (Figma 691:14351 — 354x354, rounded-[8px]) */}
              <div className="relative aspect-square w-full overflow-hidden rounded-[8px] bg-blush-dawn">
                {item.image_url ? (
                  <Image
                    src={item.image_url}
                    alt={item.name}
                    fill
                    priority
                    unoptimized
                    className="object-cover"
                  />
                ) : (
                  <div className="flex size-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-blush-dawn to-dreamy-sky/40 p-6 text-center">
                    <Image
                      src="/images/lost-found/search.svg"
                      alt=""
                      width={48}
                      height={48}
                      unoptimized
                      className="block shrink-0 opacity-60"
                    />
                    <span className="text-[16px] leading-[1.6] font-medium text-deep-ocean/70">
                      ไม่มีรูปภาพประกอบ
                    </span>
                  </div>
                )}
              </div>

              {/* Item title, status badge, time, location & optional description */}
              <div className="flex w-full flex-col items-start gap-3">
                <div className="flex w-full flex-col items-start gap-2">
                  <h1 className="w-full break-words text-[32px] leading-[1.2] font-bold tracking-[0.48px] text-white">
                    {item.name}
                  </h1>

                  {/* Status badge (Figma 691:14374 / 697:14428) */}
                  <span className="inline-flex h-[30px] items-center justify-center bg-azure-blue px-3 py-1 text-[14px] leading-[1.6] font-bold whitespace-nowrap text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean)]">
                    {getLostFoundDetailBadgeLabel(item)}
                  </span>
                </div>

                {/* Metadata rows (Figma 691:14360) */}
                <div className="flex w-full flex-col items-start gap-1">
                  <div className="flex w-full items-center gap-3">
                    <Image
                      src="/images/lost-found/clock-white.svg"
                      alt=""
                      width={24}
                      height={24}
                      unoptimized
                      className="block shrink-0"
                    />
                    <p className="text-[20px] leading-[1.2] font-bold tracking-[0.1px] text-white">
                      {getLostFoundTimeLabel(item)}
                    </p>
                  </div>

                  {item.location ? (
                    <div className="flex w-full items-start gap-3">
                      <Image
                        src="/images/lost-found/map-pin-white.svg"
                        alt=""
                        width={24}
                        height={24}
                        unoptimized
                        className="mt-0.5 block shrink-0"
                      />
                      <p className="min-w-0 flex-1 break-words text-[20px] leading-[1.2] font-bold tracking-[0.1px] text-white">
                        {item.location}
                      </p>
                    </div>
                  ) : null}
                </div>

                {item.description ? (
                  <p className="mt-1 w-full break-words whitespace-pre-line rounded-[8px] bg-deep-midnight/55 px-4 py-3 text-[16px] leading-[1.6] font-light text-white/95">
                    {item.description}
                  </p>
                ) : null}
              </div>
            </div>

            {/* Primary CTA Button (Figma 697:14398 — Button Style=Filled, Color=Pink) */}
            <Link
              href={contactHref}
              className="relative flex w-full cursor-pointer items-center justify-center gap-2 bg-lotus-pink px-8 py-4 text-[20px] leading-[1.2] font-bold tracking-[0.1px] whitespace-nowrap text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-8px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-8px_0_0_var(--color-lotus-pink-shadow)] transition-[transform,filter] duration-150 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-white motion-reduce:transition-none"
            >
              ติดต่อ Staff
            </Link>
          </article>
        )}
      </div>
    </main>
  );
}
