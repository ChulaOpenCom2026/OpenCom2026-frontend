"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  getDisplayNickname,
  UserAvatarMenu,
} from "@/components/layout/user-avatar-menu";
import { cn } from "@/lib/utils";
import type { UserProfile } from "@/types/user";

export type TopBarTimeVariant = "9-11" | "11-13" | "13-16" | "-" | "Back" | "Guest";

export interface TopBarProps {
  user?: UserProfile | null;
  /** Optional explicit variant; defaults to Bangkok local time greeting. */
  time?: TopBarTimeVariant;
  /** Optional back destination URL when `time` is `"Back"` or `"Guest"`. */
  backHref?: string;
  /** Optional back button handler when `time` is `"Back"` or `"Guest"`. */
  onBack?: () => void;
  /** Stick to the top of the viewport while scrolling (default: true). */
  sticky?: boolean;
  className?: string;
}

function getBangkokHour(): number {
  const formatted = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Bangkok",
    hour: "numeric",
    hour12: false,
  }).format(new Date());
  return Number.parseInt(formatted, 10);
}

function resolveGreetingVariant(
  hour: number | null
): Exclude<TopBarTimeVariant, "Back" | "Guest"> {
  if (hour === null) return "-";
  if (hour >= 9 && hour < 11) return "9-11";
  if (hour >= 11 && hour < 13) return "11-13";
  if (hour >= 13 && hour < 16) return "13-16";
  return "-";
}

function getGreetingPrefix(variant: Exclude<TopBarTimeVariant, "Back" | "Guest">): string {
  switch (variant) {
    case "9-11":
      return "สวัสดีตอนเช้า";
    case "11-13":
      return "สวัสดีตอนเที่ยง";
    case "13-16":
      return "สวัสดีตอนบ่าย";
    default:
      return "สวัสดี";
  }
}

function subscribeMinute(onTick: () => void) {
  const id = window.setInterval(onTick, 60_000);
  return () => window.clearInterval(id);
}

const getClientHourSnapshot = () => getBangkokHour();
const getServerHourSnapshot = () => null;

const BACK_BUTTON_CLASS =
  "relative flex size-[40px] shrink-0 cursor-pointer items-center justify-center bg-azure-blue px-3 py-2 shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-twilight-indigo),inset_0_-4px_0_0_var(--color-twilight-indigo)] transition-[transform,filter] duration-150 hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none";

/**
 * Top Bar (Figma 605:3305 / 611:13134).
 * Displays time-based Thai greeting with user's nickname (or Back button),
 * a circular initial avatar with an account/logout menu (hidden in Guest variant
 * and hidden on desktop where the Desktop Navigation Bar already renders the avatar),
 * and clears the fixed Desktop Navigation Bar when signed in on large viewports.
 */
export function TopBar({
  user,
  time,
  backHref,
  onBack,
  sticky = true,
  className,
}: TopBarProps) {
  const router = useRouter();
  const clientHour = useSyncExternalStore(
    subscribeMinute,
    getClientHourSnapshot,
    getServerHourSnapshot
  );

  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    if (!sticky) return;

    function updateScrollState() {
      setIsScrolled(window.scrollY > 12);
    }

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, [sticky]);

  const nickname = getDisplayNickname(user);
  const resolvedVariant: TopBarTimeVariant = time ?? resolveGreetingVariant(clientHour);
  const isBackVariant = resolvedVariant === "Back" || resolvedVariant === "Guest";
  const showAvatar = resolvedVariant !== "Guest";
  const hasDesktopNavbar = Boolean(user);

  return (
    <header
      className={cn(
        "z-40 w-full shrink-0 border-b transition-[background-color,border-color,box-shadow,padding] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        sticky ? (hasDesktopNavbar ? "sticky top-0 lg:relative" : "sticky top-0") : "relative",
        sticky && isScrolled
          ? "border-dreamy-sky/15 bg-deep-ocean/82 pt-[calc(env(safe-area-inset-top)+12px)] pb-3 shadow-[0_8px_24px_rgba(10,20,54,0.42)] backdrop-blur-md"
          : "border-transparent bg-transparent pt-[calc(env(safe-area-inset-top)+24px)] pb-2",
        hasDesktopNavbar &&
          "lg:border-transparent lg:bg-transparent lg:pt-[124px] lg:pb-2 lg:shadow-none lg:backdrop-blur-none xl:pt-[140px]",
        className
      )}
    >
      <div className="mx-auto flex min-h-[48px] w-full max-w-[402px] animate-[home-section-enter_480ms_cubic-bezier(0.22,1,0.36,1)_both] items-center justify-between gap-3 px-6 motion-reduce:animate-none">
        {isBackVariant ? (
          backHref ? (
            <Link href={backHref} aria-label="ย้อนกลับ" className={BACK_BUTTON_CLASS}>
              <Image
                src="/images/home/arrow-left.svg"
                alt=""
                width={16}
                height={16}
                unoptimized
                className="block shrink-0"
              />
            </Link>
          ) : (
            <button
              type="button"
              onClick={onBack ?? (() => router.back())}
              aria-label="ย้อนกลับ"
              className={BACK_BUTTON_CLASS}
            >
              <Image
                src="/images/home/arrow-left.svg"
                alt=""
                width={16}
                height={16}
                unoptimized
                className="block shrink-0"
              />
            </button>
          )
        ) : (
          <p className="min-w-0 truncate py-1.5 text-[24px] leading-[1.45] font-bold tracking-[0.24px] text-dreamy-sky">
            {nickname
              ? `${getGreetingPrefix(resolvedVariant)} ${nickname}`
              : getGreetingPrefix(resolvedVariant)}
          </p>
        )}

        {/* User avatar + account menu (hidden on Guest Home and on desktop where Desktop Navbar shows it) */}
        {showAvatar ? (
          <UserAvatarMenu user={user} className={hasDesktopNavbar ? "lg:hidden" : undefined} />
        ) : null}
      </div>
    </header>
  );
}
