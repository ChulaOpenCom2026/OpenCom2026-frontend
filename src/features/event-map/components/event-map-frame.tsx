"use client";

import type { ReactNode } from "react";
import { SponsorFooter } from "@/components/layout/footer";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { TopBar } from "@/features/landing/components/top-bar";
import { cn } from "@/lib/utils";
import styles from "./event-map.module.css";

const AMBIENT_BUBBLES = [
  { left: "12%", top: "22%", size: 10, duration: "7.4s", delay: "-1.4s" },
  { left: "86%", top: "17%", size: 14, duration: "8.8s", delay: "-4.2s" },
  { left: "22%", top: "46%", size: 12, duration: "9.2s", delay: "-2.9s" },
  { left: "78%", top: "42%", size: 8, duration: "6.9s", delay: "-5.0s" },
  { left: "9%", top: "66%", size: 15, duration: "10.0s", delay: "-0.8s" },
  { left: "90%", top: "62%", size: 11, duration: "8.2s", delay: "-6.1s" },
  { left: "54%", top: "74%", size: 9, duration: "7.6s", delay: "-3.3s" },
] as const;

function EventMapUnderwaterAmbience() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* Soft sunlit surface shimmer matching Home page */}
      <div className="absolute top-[-120px] left-1/2 z-10 h-[340px] w-[420px] -translate-x-1/2">
        <div className="size-full animate-[landing-sunbeam-shimmer_5.5s_ease-in-out_infinite] rounded-full bg-[radial-gradient(circle,rgba(165,200,248,0.42)_0%,rgba(165,200,248,0)_70%)] motion-reduce:animate-none" />
      </div>

      {/* Delicate rising underwater bubbles matching Home page */}
      <div className="absolute inset-0 z-10 overflow-hidden">
        {AMBIENT_BUBBLES.map((bubble, idx) => (
          <span
            key={idx}
            style={{
              left: bubble.left,
              top: bubble.top,
              width: bubble.size,
              height: bubble.size,
              animationDuration: bubble.duration,
              animationDelay: bubble.delay,
            }}
            className="absolute animate-[landing-bubble-rise_8s_ease-in-out_infinite] rounded-full border border-white/35 bg-white/10 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.45)] will-change-transform motion-reduce:hidden"
          />
        ))}
      </div>
    </div>
  );
}

export function EventMapFrame({ backHref, children }: { backHref: string; children: ReactNode }) {
  const { data: user } = useCurrentUser();

  return (
    <div className={cn(styles.page, user && "max-lg:-mb-28")}>
      <EventMapUnderwaterAmbience />
      <div className="relative z-20 flex min-h-dvh w-full flex-col">
        <TopBar user={user} time={user ? "Back" : "Guest"} backHref={backHref} />
        <div className="flex-1">{children}</div>
        <SponsorFooter className="mt-8" reserveNavbarSpace={Boolean(user)} />
      </div>
    </div>
  );
}
