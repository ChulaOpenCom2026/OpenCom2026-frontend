"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  /** Tailwind animate-[...] utility class applied once the element enters the viewport. */
  animationClassName?: string;
  /** Optional entrance delay in milliseconds. */
  delayMs?: number;
  threshold?: number;
  rootMargin?: string;
}

/**
 * Lightweight IntersectionObserver scroll-reveal wrapper matching the Home page
 * reveal choreography (ContactSection / SponsorFooter), with full reduced-motion fallback.
 */
export function ScrollReveal({
  children,
  className,
  animationClassName = "animate-[home-section-enter_520ms_cubic-bezier(0.22,1,0.36,1)_both]",
  delayMs = 0,
  threshold = 0.12,
  rootMargin = "0px 0px -24px 0px",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || isVisible) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isVisible, threshold, rootMargin]);

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
      className={cn(
        "will-change-transform",
        isVisible
          ? `${animationClassName} motion-reduce:animate-none`
          : "opacity-0 motion-reduce:opacity-100",
        className
      )}
    >
      {children}
    </div>
  );
}
