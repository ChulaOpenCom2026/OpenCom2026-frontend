import Image from "next/image";
import { useId } from "react";
import { cn } from "@/lib/utils";

export type AuthTransitionDirection = "initial" | "left" | "right";

type AuthHeaderProps = {
  title: string;
  direction?: AuthTransitionDirection;
};

const titleAnimationByDirection: Record<AuthTransitionDirection, string> = {
  initial: "animate-[auth-title-enter_480ms_cubic-bezier(0.22,1,0.36,1)_80ms_both]",
  right: "animate-[auth-title-from-right_380ms_cubic-bezier(0.22,1,0.36,1)_both]",
  left: "animate-[auth-title-from-left_380ms_cubic-bezier(0.22,1,0.36,1)_both]",
};

/**
 * Mascot hero banner matching Figma Register Header (370:4300) and Login Header (370:4304).
 * Renders the 402x170 axolotl artwork with arched white title + deep-ocean outline on the forehead.
 */
export function AuthHeader({ title, direction = "initial" }: AuthHeaderProps) {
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
