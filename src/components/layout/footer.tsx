"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface SponsorLogoItem {
  id: string;
  name: string;
  src: string;
  width: number;
  height: number;
  row: 1 | 2;
}

export const DEFAULT_SPONSOR_LOGOS: readonly SponsorLogoItem[] = [
  {
    id: "major-cineplex",
    name: "Major Cineplex",
    src: "/images/sponsors/major-cineplex.png",
    width: 74,
    height: 118,
    row: 1,
  },
  {
    id: "bright-hair-studio",
    name: "Bright Hair Studio",
    src: "/images/sponsors/bright-hair-studio.png",
    width: 200,
    height: 118,
    row: 1,
  },
  {
    id: "escape-room-thailand",
    name: "Escape Room Thailand",
    src: "/images/sponsors/escape-room.png",
    width: 200,
    height: 62,
    row: 2,
  },
] as const;

export interface SponsorFooterProps {
  /** Override the curved heading text (defaults to "สนับสนุนโดย"). */
  heading?: string;
  /** Override the sponsor logo list if a page needs custom sponsors. */
  sponsors?: readonly SponsorLogoItem[];
  /** Show the decorative underwater seafloor wave borders behind the heading (default: true). */
  showWaveBorder?: boolean;
  /** Add bottom spacing to clear the fixed floating submarine navbar on authenticated pages. */
  reserveNavbarSpace?: boolean;
  className?: string;
}

/**
 * Reusable Sponsor Footer shared across Landing, Home, and inner pages (Figma 524:799 / 588:4086).
 * Includes decorative underwater wave borders, curved "สนับสนุนโดย" text path (527:811),
 * and smooth staggered scroll-reveal sponsor logos.
 */
export function SponsorFooter({
  heading = "สนับสนุนโดย",
  sponsors = DEFAULT_SPONSOR_LOGOS,
  showWaveBorder = true,
  reserveNavbarSpace = false,
  className,
}: SponsorFooterProps) {
  const footerRef = useRef<HTMLElement>(null);
  const arcId = useId();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = footerRef.current;
    if (!node || isVisible) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible]);

  const row1 = sponsors.filter((item) => item.row === 1);
  const row2 = sponsors.filter((item) => item.row === 2);

  return (
    <footer
      ref={footerRef}
      aria-label="ผู้สนับสนุนการจัดงาน"
      className={cn(
        "relative z-10 min-h-[408px] w-full shrink-0 select-none",
        reserveNavbarSpace && "pb-[148px]",
        className
      )}
    >
      {/* Underwater seafloor wave borders (Figma 524:798 -> 501:911 & 501:913) */}
      {showWaveBorder ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 sm:scale-x-[1.55] md:scale-x-[1.95] lg:scale-x-[2.4] xl:scale-x-[2.9]"
        >
          <div className="absolute top-[-461.7px] left-[calc(50%-9.25px)] flex h-[1042.905px] w-[1045.502px] -translate-x-1/2 items-center justify-center">
            <div className="animate-[landing-wave-sway_8.5s_ease-in-out_infinite] will-change-transform motion-reduce:animate-none">
              <div className="flex-none -rotate-[48.5deg]">
                <div className="relative h-[754.785px] w-[724.703px]">
                  <Image
                    src="/images/landing/ocean-border-1.png"
                    alt=""
                    fill
                    unoptimized
                    className="pointer-events-none object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
          <div className="absolute top-[-348.7px] left-[calc(50%-9.53px)] flex h-[951.341px] w-[966.94px] -translate-x-1/2 items-center justify-center">
            <div className="animate-[landing-wave-sway_11s_ease-in-out_infinite_reverse] will-change-transform motion-reduce:animate-none">
              <div className="flex-none -rotate-[143.63deg]">
                <div className="relative h-[649.219px] w-[722.739px]">
                  <Image
                    src="/images/landing/ocean-border-2.png"
                    alt=""
                    fill
                    unoptimized
                    className="pointer-events-none object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* Sponsor Heading + Logos (Figma 527:815) */}
      <div className="relative z-20 mx-auto flex w-[306px] max-w-[calc(100%-32px)] flex-col items-center pt-[44px] pb-6">
        {/* Curved "สนับสนุนโดย" text path nestled in the dark wave ribbon (Figma 527:811) */}
        <h2
          className={cn(
            "mb-[54px] flex w-full justify-center will-change-transform",
            isVisible
              ? "animate-[sponsor-heading-enter_560ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none"
              : "opacity-0 motion-reduce:opacity-100"
          )}
        >
          <span className="sr-only">{heading}</span>
          <svg
            aria-hidden="true"
            viewBox="0 0 220 56"
            className="h-[52px] w-[206px] overflow-visible"
          >
            <defs>
              <path id={arcId} d="M 16,12 Q 110,46 204,14" fill="none" />
            </defs>
            <text
              fill="#FFFFFF"
              className="font-sans text-[20px] font-bold tracking-[0.2px]"
            >
              <textPath href={`#${arcId}`} startOffset="50%" textAnchor="middle">
                {heading}
              </textPath>
            </text>
          </svg>
        </h2>

        {/* Sponsor Logos (Figma 527:814) */}
        <div className="flex w-full flex-col items-center gap-8">
          {row1.length > 0 ? (
            <div className="flex w-full items-center justify-center gap-8">
              {row1.map((sponsor, index) => (
                <div
                  key={sponsor.id}
                  style={{
                    width: sponsor.width,
                    height: sponsor.height,
                    animationDelay: `${90 + index * 110}ms`,
                  }}
                  className={cn(
                    "relative shrink-0 will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:scale-[1.03] motion-reduce:transition-none",
                    isVisible
                      ? "animate-[sponsor-logo-enter_580ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none"
                      : "opacity-0 motion-reduce:opacity-100"
                  )}
                >
                  <Image
                    src={sponsor.src}
                    alt={sponsor.name}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                </div>
              ))}
            </div>
          ) : null}

          {row2.map((sponsor, index) => (
            <div
              key={sponsor.id}
              style={{
                width: sponsor.width,
                height: sponsor.height,
                animationDelay: `${90 + (row1.length + index) * 110}ms`,
              }}
              className={cn(
                "relative shrink-0 will-change-transform transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:scale-[1.03] motion-reduce:transition-none",
                isVisible
                  ? "animate-[sponsor-logo-enter_580ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none"
                  : "opacity-0 motion-reduce:opacity-100"
              )}
            >
              <Image
                src={sponsor.src}
                alt={sponsor.name}
                fill
                unoptimized
                className="object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}

/** Default shared page footer alias for convenient reuse across pages. */
export const Footer = SponsorFooter;
export type FooterProps = SponsorFooterProps;
