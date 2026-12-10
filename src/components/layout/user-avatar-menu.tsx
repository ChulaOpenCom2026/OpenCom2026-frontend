"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useLogout } from "@/features/auth/hooks/use-auth";
import { cn } from "@/lib/utils";
import type { UserProfile } from "@/types/user";

export function getDisplayInitial(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "O";
  const chars = Array.from(trimmed);
  return chars[0].toUpperCase();
}

export function getDisplayNickname(user?: UserProfile | null): string {
  return user?.nickname?.trim() || user?.first_name?.trim() || user?.username || "";
}

export interface UserAvatarMenuProps {
  user?: UserProfile | null;
  className?: string;
}

/**
 * Circular initial avatar with interactive account/logout dropdown menu.
 * Shared by the mobile TopBar and the desktop Navigation Bar (Figma 777:7088 / 758:6766).
 */
export function UserAvatarMenu({ user, className }: UserAvatarMenuProps) {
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

  const nickname = getDisplayNickname(user);
  const initial = getDisplayInitial(nickname);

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
    <div ref={menuRef} className={cn("relative shrink-0", className)}>
      <button
        type="button"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        aria-label={`บัญชีผู้ใช้ ${nickname || "OpenCom"}`}
        className="flex size-[48px] cursor-pointer items-center justify-center rounded-full border border-twilight-indigo bg-dreamy-sky p-2 text-center font-sans text-[24px] leading-[1.2] font-bold tracking-[0.24px] text-deep-ocean transition-[transform,filter] duration-150 hover:brightness-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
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
  );
}
