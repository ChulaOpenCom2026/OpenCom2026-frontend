import Image from "next/image";
import { useId } from "react";

type AuthHeaderProps = {
  title: string;
};

/**
 * Mascot hero banner matching Figma Register Header (370:4300) and Login Header (370:4304).
 * Renders the 402x170 axolotl artwork with arched white title + deep-ocean outline on the forehead.
 */
export function AuthHeader({ title }: AuthHeaderProps) {
  const arcId = useId();

  return (
    <header className="relative aspect-[402/170] w-full shrink-0 overflow-hidden select-none">
      <Image
        src="/images/auth/header-mascot.png"
        alt=""
        fill
        priority
        unoptimized
        className="pointer-events-none animate-[auth-header-enter_420ms_cubic-bezier(0.22,1,0.36,1)_both] object-cover motion-reduce:animate-none"
      />
      <h1 className="sr-only">{title}</h1>
      <svg
        key={title}
        viewBox="0 0 402 170"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full animate-[auth-title-swap_300ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none"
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
