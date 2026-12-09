import Image from "next/image";
import Link from "next/link";
import { useId } from "react";
import { cn } from "@/lib/utils";

export type AuthTransitionDirection = "initial" | "left" | "right";

type AuthHeaderProps = {
  title: string;
  direction?: AuthTransitionDirection;
  backHref?: string;
};

const titleAnimationByDirection: Record<AuthTransitionDirection, string> = {
  initial: "animate-[auth-title-enter_480ms_cubic-bezier(0.22,1,0.36,1)_80ms_both]",
  right: "animate-[auth-title-from-right_380ms_cubic-bezier(0.22,1,0.36,1)_both]",
  left: "animate-[auth-title-from-left_380ms_cubic-bezier(0.22,1,0.36,1)_both]",
};

/**
 * Mascot hero banner matching Figma Register Header (370:4300) and Login Header (370:4304).
 * Renders the 402x170 axolotl artwork with arched white title + deep-ocean outline on the forehead
 * and the top-left pixel-art back button (Figma 611:11295 / 611:11315).
 */
export function AuthHeader({ title, direction = "initial", backHref = "/" }: AuthHeaderProps) {
  const arcId = useId();

  return (
    <header className="relative aspect-[402/170] w-full shrink-0 overflow-hidden select-none">
      <div className="absolute inset-0 animate-[auth-header-enter_560ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none">
        <div className="relative size-full animate-[auth-mascot-breathe_6.4s_ease-in-out_infinite] will-change-transform motion-reduce:animate-none">
          <Image
            src="/images/auth/header-mascot.png"
            alt=""
            fill
            priority
            unoptimized
            className="pointer-events-none object-cover"
          />
        </div>
      </div>

      {/* Subtle sunlit underwater shimmer across the top of the header */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 left-1/2 h-28 w-72 -translate-x-1/2 animate-[auth-sunbeam-drift_6s_ease-in-out_infinite] rounded-full bg-[radial-gradient(circle,rgba(165,200,248,0.42)_0%,rgba(165,200,248,0)_70%)] motion-reduce:animate-none"
      />

      {/* Pixel-art back button (Figma 611:11295 / 611:11315): 40x40 at left 24px, top 16px */}
      <div className="absolute top-4 left-6 z-10 animate-[auth-icon-pop_360ms_cubic-bezier(0.22,1,0.36,1)_80ms_both] motion-reduce:animate-none">
        <Link
          href={backHref}
          aria-label="ย้อนกลับ"
          className="flex size-10 items-center justify-center bg-azure-blue px-3 py-2 shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-twilight-indigo),inset_0_-4px_0_0_var(--color-twilight-indigo)] transition-[transform,filter,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0.5 active:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-2px_0_0_0_var(--color-twilight-indigo),inset_0_-2px_0_0_var(--color-twilight-indigo)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:translate-y-0"
        >
          <Image
            src="/images/auth/arrow-left.svg"
            alt=""
            width={16}
            height={16}
            priority
            unoptimized
            className="block shrink-0"
          />
        </Link>
      </div>

      <h1 className="sr-only">{title}</h1>
      <svg
        key={title}
        viewBox="0 0 402 170"
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 size-full will-change-transform motion-reduce:animate-none",
          titleAnimationByDirection[direction],
        )}
      >
        <defs>
          <path id={arcId} d="M 41 95 Q 201 48 361 95" fill="none" />
        </defs>
        <text
          fill="#ffffff"
          stroke="#1b2f5e"
          strokeWidth="5"
          strokeLinejoin="round"
          strokeLinecap="round"
          paintOrder="stroke fill"
          className="font-sans text-[24px] font-bold tracking-[0.24px]"
        >
          <textPath href={`#${arcId}`} startOffset="50%" textAnchor="middle">
            {title}
          </textPath>
        </text>
      </svg>
    </header>
  );
}
