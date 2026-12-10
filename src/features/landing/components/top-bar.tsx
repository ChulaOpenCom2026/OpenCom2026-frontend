"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { useLogout } from "@/features/auth/hooks/use-auth";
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

function getDisplayInitial(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "O";
  const chars = Array.from(trimmed);
  return chars[0].toUpperCase();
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
 * a circular initial avatar with an account/logout menu (hidden in Guest variant),
 * and sticks smoothly to the top of the viewport while scrolling.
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
  const logout = useLogout();
  const clientHour = useSyncExternalStore(
    subscribeMinute,
    getClientHourSnapshot,
    getServerHourSnapshot
  );

  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!sticky) return;

    function updateScrollState() {
      setIsScrolled(window.scrollY > 12);
    }

    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, [sticky]);

  useEffect(() => {
    if (!menuOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const nickname = user?.nickname?.trim() || user?.first_name?.trim() || user?.username || "";
  const initial = getDisplayInitial(nickname);
  const resolvedVariant: TopBarTimeVariant = time ?? resolveGreetingVariant(clientHour);
  const isBackVariant = resolvedVariant === "Back" || resolvedVariant === "Guest";
  const showAvatar = resolvedVariant !== "Guest";

  function handleLogout() {
    logout.mutate(undefined, {
      onSuccess: () => {
        setMenuOpen(false);
        toast.success("ออกจากระบบแล้ว");
        router.refresh();
      },
      onError: () => {
        toast.error("ออกจากระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      },
    });
  }

  return (
    <header
      className={cn(
        "z-40 w-full shrink-0 border-b transition-[background-color,border-color,box-shadow,padding] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
        sticky ? "sticky top-0" : "relative",
        sticky && isScrolled
          ? "border-dreamy-sky/15 bg-deep-ocean/82 pt-[calc(env(safe-area-inset-top)+12px)] pb-3 shadow-[0_8px_24px_rgba(10,20,54,0.42)] backdrop-blur-md"
          : "border-transparent bg-transparent pt-[calc(env(safe-area-inset-top)+24px)] pb-2",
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

        {/* User avatar + lightweight account/logout menu (hidden on Guest Home) */}
        {showAvatar ? (
          <div ref={menuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label={`บัญชีผู้ใช้ ${nickname || "OpenCom"}`}
              className="flex size-[48px] cursor-pointer items-center justify-center rounded-full border border-twilight-indigo bg-dreamy-sky text-center text-[24px] leading-none font-bold tracking-[0.24px] text-deep-ocean transition-[transform,filter] duration-150 hover:brightness-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
            >
              {initial}
            </button>

            {menuOpen && user ? (
              <div
                role="menu"
                className="absolute top-[56px] right-0 z-50 w-[212px] origin-top-right animate-[home-popover-enter_220ms_cubic-bezier(0.22,1,0.36,1)_both] bg-deep-ocean p-3 text-white shadow-[0_4px_0_0_var(--color-sapphire-blue),0_-4px_0_0_var(--color-sapphire-blue),4px_0_0_0_var(--color-sapphire-blue),-4px_0_0_0_var(--color-sapphire-blue)] motion-reduce:animate-none"
              >
                <div className="border-b border-white/15 pb-2">
                  <p className="truncate text-[16px] leading-[1.4] font-bold text-white">
                    {user.nickname || user.first_name}
                  </p>
                  <p className="truncate font-mono text-[12px] leading-[1.5] text-dreamy-sky">
                    @{user.username}
                  </p>
                </div>
                <button
                  type="button"
                  role="menuitem"
                  disabled={logout.isPending}
                  onClick={handleLogout}
                  className="mt-2.5 flex h-[36px] w-full cursor-pointer items-center justify-center bg-lotus-pink px-3 text-[14px] leading-[1.6] font-bold text-white shadow-[0_3px_0_0_var(--color-deep-midnight),0_-3px_0_0_var(--color-deep-midnight),3px_0_0_0_var(--color-deep-midnight),-3px_0_0_0_var(--color-deep-midnight),inset_-3px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-3px_0_0_var(--color-lotus-pink-shadow)] transition-[filter,transform] duration-150 hover:brightness-105 active:translate-y-0.5 disabled:opacity-60"
                >
                  {logout.isPending ? "กำลังออกจากระบบ..." : "ออกจากระบบ"}
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </header>
  );
}
