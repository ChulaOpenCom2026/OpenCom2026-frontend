"use client";

import Image from "next/image";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type AdminQaTab = "queue" | "log";

type AdminPixelVariant = "blue-lg" | "pink-lg" | "white-pink-sm";

const ADMIN_PIXEL_VARIANT_STYLES: Record<AdminPixelVariant, string> = {
  "blue-lg":
    "bg-azure-blue text-white px-3.5 py-3 sm:px-8 sm:py-4 text-[15px] sm:text-[20px] leading-[1.2] tracking-[0.1px] " +
    "shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-5px_0_0_0_var(--color-twilight-indigo),inset_0_-5px_0_0_var(--color-twilight-indigo)] " +
    "sm:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-8px_0_0_0_var(--color-twilight-indigo),inset_0_-8px_0_0_var(--color-twilight-indigo)] " +
    "active:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-2px_0_0_0_var(--color-twilight-indigo),inset_0_-2px_0_0_var(--color-twilight-indigo)]",
  "pink-lg":
    "bg-lotus-pink text-white px-3.5 py-3 sm:px-8 sm:py-4 text-[15px] sm:text-[20px] leading-[1.2] tracking-[0.1px] " +
    "shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-5px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-5px_0_0_var(--color-lotus-pink-shadow)] " +
    "sm:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-8px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-8px_0_0_var(--color-lotus-pink-shadow)] " +
    "active:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-2px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-2px_0_0_var(--color-lotus-pink-shadow)]",
  "white-pink-sm":
    "h-9 sm:h-10 bg-white text-lotus-pink px-3 sm:px-4 py-1.5 sm:py-2 text-[13px] sm:text-[14px] leading-[1.6] " +
    "shadow-[0_4px_0_0_var(--color-lotus-pink-shadow),0_-4px_0_0_var(--color-lotus-pink-shadow),4px_0_0_0_var(--color-lotus-pink-shadow),-4px_0_0_0_var(--color-lotus-pink-shadow),inset_-4px_0_0_0_var(--color-lotus-pink),inset_0_-4px_0_0_var(--color-lotus-pink)] " +
    "active:shadow-[0_4px_0_0_var(--color-lotus-pink-shadow),0_-4px_0_0_var(--color-lotus-pink-shadow),4px_0_0_0_var(--color-lotus-pink-shadow),-4px_0_0_0_var(--color-lotus-pink-shadow),inset_-1px_0_0_0_var(--color-lotus-pink),inset_0_-1px_0_0_var(--color-lotus-pink)]",
};

export interface AdminQaPixelButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: AdminPixelVariant;
  children: ReactNode;
}

export function AdminQaPixelButton({
  variant = "pink-lg",
  className,
  type = "button",
  children,
  ...props
}: AdminQaPixelButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-none font-bold whitespace-nowrap select-none " +
          "transition-[transform,filter,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] " +
          "hover:-translate-y-0.5 hover:brightness-[1.04] active:translate-y-[3px] active:brightness-95 " +
          "focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-lotus-pink " +
          "disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0",
        ADMIN_PIXEL_VARIANT_STYLES[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export interface AdminQaCategoryTabsProps {
  activeTab: AdminQaTab;
  logCount: number;
  onChange: (tab: AdminQaTab) => void;
}

/**
 * Pixel-framed category tabs matching Figma (777:7093 / 758:5744).
 */
export function AdminQaCategoryTabs({
  activeTab,
  logCount,
  onChange,
}: AdminQaCategoryTabsProps) {
  const isQueue = activeTab === "queue";
  const isLog = activeTab === "log";

  const selectedTabClass =
    "bg-lotus-pink text-deep-ocean " +
    "shadow-[0_4px_0_0_var(--color-deep-coral),0_-4px_0_0_var(--color-deep-coral),4px_0_0_0_var(--color-deep-coral),-4px_0_0_0_var(--color-deep-coral),inset_0_-4px_0_0_var(--color-lotus-pink-shadow),inset_-4px_0_0_0_var(--color-lotus-pink-shadow)]";
  const unselectedTabClass =
    "bg-transparent text-white hover:bg-white/5";

  return (
    <div
      role="tablist"
      aria-label="มุมมองจัดการคิว Q&A"
      className="grid w-full shrink-0 grid-cols-2 gap-3 bg-deep-ocean p-2 shadow-[0_4px_0_0_var(--color-sapphire-blue),0_-4px_0_0_var(--color-sapphire-blue),4px_0_0_0_var(--color-sapphire-blue),-4px_0_0_0_var(--color-sapphire-blue)] sm:w-[236px] sm:gap-4"
    >
      <button
        type="button"
        role="tab"
        aria-selected={isQueue}
        onClick={() => onChange("queue")}
        className={cn(
          "flex h-[42px] cursor-pointer items-center justify-center p-2 font-bold whitespace-nowrap transition-[background-color,color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lotus-pink sm:h-[44px]",
          isQueue ? selectedTabClass : unselectedTabClass,
        )}
      >
        <span className="text-[18px] leading-[1.2] tracking-[0.1px] sm:text-[20px]">
          คุมคิว
        </span>
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={isLog}
        onClick={() => onChange("log")}
        className={cn(
          "flex h-[42px] cursor-pointer items-center justify-center gap-1 p-2 font-bold whitespace-nowrap transition-[background-color,color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lotus-pink sm:h-[44px]",
          isLog ? selectedTabClass : unselectedTabClass,
        )}
      >
        <span className="text-[18px] leading-[1.2] tracking-[0.1px] sm:text-[20px]">
          Log
        </span>
        <span className="text-[15px] leading-[1.6] tabular-nums sm:text-[16px]">
          ({logCount})
        </span>
      </button>
    </div>
  );
}

export interface AdminQaToggleButtonProps {
  isOpen: boolean;
  disabled?: boolean;
  onToggle: (nextOpen: boolean) => void;
}

/**
 * Queue registration open/close toggle matching Figma component 758:6825.
 */
export function AdminQaToggleButton({
  isOpen,
  disabled = false,
  onToggle,
}: AdminQaToggleButtonProps) {
  return (
    <div className="flex shrink-0 items-center justify-center gap-2 select-none">
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (isOpen) {
            onToggle(false);
          }
        }}
        className={cn(
          "cursor-pointer text-[16px] font-bold leading-[1.2] tracking-[0.1px] whitespace-nowrap text-morning-blue transition-opacity disabled:pointer-events-none disabled:opacity-50 sm:text-[20px]",
          isOpen ? "opacity-85 hover:opacity-100" : "opacity-100",
        )}
      >
        ปิดรับสมัคร
      </button>

      <button
        type="button"
        role="switch"
        aria-checked={isOpen}
        aria-label={isOpen ? "ปิดรับสมัครคิว Q&A" : "เปิดรับสมัครคิว Q&A"}
        disabled={disabled}
        onClick={() => onToggle(!isOpen)}
        className="relative block h-[40px] w-[74px] shrink-0 cursor-pointer transition-transform duration-150 hover:scale-[1.02] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lotus-pink disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none sm:h-[48px] sm:w-[88px]"
      >
        <Image
          src={
            isOpen
              ? "/images/admin-qa/toggle-open.svg"
              : "/images/admin-qa/toggle-close.svg"
          }
          alt=""
          width={88}
          height={48}
          unoptimized
          loading="eager"
          className="block h-full w-full shrink-0"
        />
      </button>

      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!isOpen) {
            onToggle(true);
          }
        }}
        className={cn(
          "cursor-pointer text-[16px] font-bold leading-[1.2] tracking-[0.1px] whitespace-nowrap text-blush-dawn transition-opacity disabled:pointer-events-none disabled:opacity-50 sm:text-[20px]",
          isOpen ? "opacity-100" : "opacity-85 hover:opacity-100",
        )}
      >
        เปิดรับสมัคร
      </button>
    </div>
  );
}
