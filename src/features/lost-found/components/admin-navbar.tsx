"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useLogout } from "@/features/auth/hooks/use-auth";
import { cn } from "@/lib/utils";
import type { UserProfile } from "@/types/user";

interface AdminNavItem {
  label: string;
  href: string;
  icon: string;
  active?: boolean;
}

const ADMIN_NAV_ITEMS: readonly AdminNavItem[] = [
  { label: "Home", href: "/", icon: "/images/navbar/house-inactive.svg" },
  { label: "Q&A", href: "/qa", icon: "/images/navbar/qa-inactive.svg" },
  { label: "Workshop", href: "/workshops", icon: "/images/navbar/workshop-inactive.svg" },
  { label: "Map", href: "/event-map", icon: "/images/navbar/map-inactive.svg" },
  { label: "My Ticket", href: "/my-ticket", icon: "/images/navbar/ticket-inactive.svg" },
  { label: "Admin", href: "/admin/lost-found", icon: "/images/admin/user-key.svg", active: true },
] as const;

function getDisplayInitial(user?: UserProfile | null): string {
  const name = user?.nickname?.trim() || user?.first_name?.trim() || user?.username || "A";
  return Array.from(name)[0]?.toUpperCase() ?? "A";
}

export interface AdminNavbarProps {
  user?: UserProfile | null;
  className?: string;
}

/**
 * Desktop Submarine Navigation Bar for Admin Control pages (Figma 777:8100).
 * Displays the OpenCom logo, primary route pills with active Admin tab, and user avatar menu.
 */
export function AdminNavbar({ user, className }: AdminNavbarProps) {
  const router = useRouter();
  const logout = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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

  function handleLogout() {
    logout.mutate(undefined, {
      onSuccess: () => {
        setMenuOpen(false);
        toast.success("ออกจากระบบแล้ว");
        router.push("/");
        router.refresh();
      },
      onError: () => {
        toast.error("ออกจากระบบไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      },
    });
  }

  const initial = getDisplayInitial(user);

  return (
    <header className={cn("relative z-40 w-full max-w-[1200px] shrink-0 select-none", className)}>
      <div className="relative flex min-h-[80px] w-full items-center">
        {/* Submarine left nose accent (desktop) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 hidden h-[80px] w-[96px] lg:block"
        >
          <Image
            src="/images/navbar/nose-ellipse.svg"
            alt=""
            width={96}
            height={80}
            unoptimized
            className="block shrink-0"
          />
        </div>

        {/* Main submarine pill hull */}
        <div className="relative z-10 flex min-h-[80px] w-full flex-wrap items-center justify-between gap-4 rounded-[32px] bg-gradient-to-r from-deep-ocean to-deep-midnight px-5 py-3 lg:mx-[16px] lg:flex-nowrap lg:rounded-full lg:px-6 lg:py-4">
          <Link
            href="/"
            aria-label="กลับหน้าหลัก OpenCom CU 2026"
            className="relative block h-[48px] w-[108px] shrink-0 transition-transform duration-150 hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lotus-pink"
          >
            <Image
              src="/images/landing/opencom-logo.png"
              alt="OpenCom CU 2026"
              fill
              priority
              unoptimized
              className="object-contain"
            />
          </Link>

          <nav
            aria-label="Admin navigation"
            className="order-3 flex w-full items-center gap-2 overflow-x-auto pb-1 lg:order-none lg:w-auto lg:gap-4 lg:overflow-visible lg:pb-0 xl:gap-6"
          >
            {ADMIN_NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 rounded-full border-2 border-solid px-4 py-2 text-[15px] leading-[1.6] font-bold whitespace-nowrap transition-[transform,filter,background-color] duration-150 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lotus-pink xl:text-[16px]",
                  item.active
                    ? "border-lotus-pink bg-blush-dawn text-deep-ocean"
                    : "border-dreamy-sky bg-twilight-indigo text-dreamy-sky hover:brightness-110",
                )}
              >
                <Image
                  src={item.icon}
                  alt=""
                  width={24}
                  height={24}
                  unoptimized
                  className="block shrink-0"
                />
                <span>{item.label}</span>
              </Link>
            ))}
          </nav>

          {/* User Avatar & Logout Menu */}
          <div ref={menuRef} className="relative shrink-0">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              aria-label={`บัญชี Admin ${user?.nickname || user?.username || ""}`}
              className="flex size-[48px] cursor-pointer items-center justify-center rounded-full border border-twilight-indigo bg-dreamy-sky text-center text-[24px] leading-none font-bold tracking-[0.24px] text-deep-ocean transition-[transform,filter] duration-150 hover:brightness-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {initial}
            </button>

            {menuOpen && user ? (
              <div
                role="menu"
                className="absolute top-[56px] right-0 z-50 w-[224px] origin-top-right animate-[home-popover-enter_220ms_cubic-bezier(0.22,1,0.36,1)_both] bg-deep-ocean p-3 text-white shadow-[0_4px_0_0_var(--color-sapphire-blue),0_-4px_0_0_var(--color-sapphire-blue),4px_0_0_0_var(--color-sapphire-blue),-4px_0_0_0_var(--color-sapphire-blue)] motion-reduce:animate-none"
              >
                <div className="border-b border-white/15 pb-2">
                  <p className="truncate text-[16px] leading-[1.4] font-bold text-white">
                    {user.nickname || user.first_name}
                  </p>
                  <p className="truncate font-mono text-[12px] leading-[1.5] text-dreamy-sky">
                    @{user.username} · {user.role}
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
        </div>

        {/* Submarine right propeller shaft & blades (desktop) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[37px] right-[4px] hidden h-[4px] w-[12px] bg-morning-blue lg:block"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[15px] right-0 hidden h-[48px] w-[8px] flex-col lg:flex"
        >
          <Image
            src="/images/navbar/propeller-blade.svg"
            alt=""
            width={8}
            height={24}
            unoptimized
            className="block shrink-0"
          />
          <Image
            src="/images/navbar/propeller-blade.svg"
            alt=""
            width={8}
            height={24}
            unoptimized
            className="block shrink-0"
          />
        </div>
      </div>
    </header>
  );
}
