"use client";

import { ArrowDown, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { SponsorFooter } from "@/components/layout/footer";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { ContactSection } from "@/features/contact/components/contact-section";
import { LostFoundSection } from "@/features/lost-found/components/lost-found-section";
import { cn } from "@/lib/utils";
import type { UserProfile } from "@/types/user";
import { EventCountdown } from "./event-countdown";
import { ScheduleSection } from "./schedule-section";
import { StageActivityPopup } from "./stage-activity-popup";
import { StageActivitySection } from "./stage-activity-section";
import { TopBar } from "./top-bar";

const LANDING_BUTTON_BASE =
  "flex h-14 w-full cursor-pointer items-center justify-center gap-2 px-8 py-4 text-[20px] leading-[1.2] font-bold tracking-[0.1px] whitespace-nowrap " +
  "transition-[transform,filter,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:translate-y-0.5 active:scale-[0.99] " +
  "focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-white motion-reduce:transition-none";

// Figma Button Style=Filled, Color=Pink: navy 4px outline, 8px sea-anemone bevel
const LANDING_PRIMARY_BUTTON =
  "bg-lotus-pink text-white hover:brightness-105 " +
  "shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-8px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-8px_0_0_var(--color-lotus-pink-shadow)]";

// Figma Button Style=Outline, Color=Pink: sea-anemone 4px outline, 8px pink bevel
const LANDING_SECONDARY_BUTTON =
  "bg-white text-lotus-pink hover:bg-blush-dawn " +
  "shadow-[0_4px_0_0_var(--color-lotus-pink-shadow),0_-4px_0_0_var(--color-lotus-pink-shadow),4px_0_0_0_var(--color-lotus-pink-shadow),-4px_0_0_0_var(--color-lotus-pink-shadow),inset_-8px_0_0_0_var(--color-lotus-pink),inset_0_-8px_0_0_var(--color-lotus-pink)]";

const AMBIENT_BUBBLES = [
  { left: "14%", top: "24%", size: 10, duration: "7.2s", delay: "-1.2s" },
  { left: "84%", top: "18%", size: 14, duration: "8.6s", delay: "-4.5s" },
  { left: "24%", top: "48%", size: 12, duration: "9.4s", delay: "-2.8s" },
  { left: "76%", top: "44%", size: 8, duration: "6.8s", delay: "-5.1s" },
  { left: "10%", top: "68%", size: 16, duration: "10.2s", delay: "-0.7s" },
  { left: "89%", top: "64%", size: 11, duration: "8.1s", delay: "-6.0s" },
  { left: "52%", top: "76%", size: 9, duration: "7.6s", delay: "-3.4s" },
] as const;

function UnderwaterBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <Image
        src="/images/landing/background.png"
        alt=""
        fill
        priority
        unoptimized
        className="object-cover object-top"
      />

      {/* Soft sunlit surface shimmer */}
      <div className="absolute top-[-120px] left-1/2 z-10 h-[340px] w-[420px] -translate-x-1/2">
        <div className="size-full animate-[landing-sunbeam-shimmer_5.5s_ease-in-out_infinite] rounded-full bg-[radial-gradient(circle,rgba(165,200,248,0.45)_0%,rgba(165,200,248,0)_70%)] motion-reduce:animate-none" />
      </div>

      {/* Delicate rising underwater bubbles */}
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

/** Guest Landing View (Figma [GUEST] Landing 491:2096). Shown when unauthenticated. */
function GuestLandingView() {
  const illustrationRef = useRef<HTMLDivElement>(null);
  const [illustrationVisible, setIllustrationVisible] = useState(false);

  useEffect(() => {
    const node = illustrationRef.current;
    if (!node || illustrationVisible) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIllustrationVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [illustrationVisible]);

  return (
    <div className="relative z-20 flex w-full flex-col items-center gap-8 pt-10 pb-0">
      {/* Decorative silhouette fish above the logo (Figma 537:823 -> 501:907) */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative h-[30px] w-full max-w-[402px] shrink-0 select-none"
      >
        <div className="absolute top-0 left-[218px] h-[30px] w-[133px] animate-[home-nav-fish-drift_6s_ease-in-out_infinite] will-change-transform motion-reduce:animate-none">
          <Image
            src="/images/landing/fish-small.png"
            alt=""
            width={39}
            height={24}
            priority
            unoptimized
            className="absolute top-0 left-0 h-[24px] w-[39px] object-cover"
          />
          <Image
            src="/images/landing/fish-large.png"
            alt=""
            width={54}
            height={30}
            priority
            unoptimized
            className="absolute top-0 left-[79px] h-[30px] w-[54px] object-cover"
          />
        </div>
      </div>

      {/* Event Content (Figma 537:817) */}
      <div className="flex w-full flex-col items-center gap-8">
        {/* Event Overview (Figma 501:898) */}
        <div className="flex w-full max-w-[402px] flex-col items-center gap-12">
          <header className="flex w-full flex-col items-center gap-2 px-4">
            <h1 className="w-full animate-[landing-logo-enter_560ms_cubic-bezier(0.22,1,0.36,1)_both] select-none motion-reduce:animate-none">
              <span className="sr-only">OpenCom CU 2026</span>
              <span className="relative block aspect-[370/112] w-full animate-[landing-logo-float_5.4s_ease-in-out_infinite] overflow-hidden will-change-transform motion-reduce:animate-none">
                <Image
                  src="/images/landing/opencom-logo.png"
                  alt=""
                  width={806}
                  height={357}
                  priority
                  unoptimized
                  className="pointer-events-none absolute top-[-22.19%] left-0 h-[146.32%] w-full max-w-none"
                />
              </span>
            </h1>

            <div className="flex w-full flex-col items-center gap-1 text-center">
              <p className="animate-[landing-fade-up_500ms_cubic-bezier(0.22,1,0.36,1)_120ms_both] bg-[linear-gradient(90deg,#efcdfc_0%,#f9d2f1_50%,#a4d4fc_100%)] bg-clip-text text-[min(32px,7.8vw)] leading-[1.2] font-bold tracking-[0.48px] whitespace-nowrap text-transparent [filter:drop-shadow(0_4px_8px_rgba(0,0,0,0.06))_drop-shadow(0_0_4px_rgba(0,0,0,0.04))] motion-reduce:animate-none">
                งานเปิดบ้านวิศวะคอม จุฬาฯ
              </p>
              <p className="animate-[landing-fade-up_500ms_cubic-bezier(0.22,1,0.36,1)_190ms_both] text-[min(20px,5vw)] leading-[1.2] font-bold tracking-[0.1px] whitespace-nowrap text-[#ebbbfe] motion-reduce:animate-none">
                <time dateTime="2026-12-12T09:00:00+07:00">12 ธันวาคม 2026</time> เวลา 9:00-16:00 น.
              </p>
              <p className="animate-[landing-fade-up_500ms_cubic-bezier(0.22,1,0.36,1)_240ms_both] text-[min(13px,3.2vw)] leading-[1.6] font-bold whitespace-nowrap text-[#ebbbfe] motion-reduce:animate-none">
                อาคารวิศวฯ 100 ปี คณะวิศวกรรมศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย
              </p>
            </div>
          </header>

          <EventCountdown />

          <nav
            aria-label="เริ่มต้นใช้งาน"
            className="flex w-[354px] max-w-[calc(100%-32px)] flex-col gap-4"
          >
            <div className="animate-[landing-fade-up_520ms_cubic-bezier(0.22,1,0.36,1)_460ms_both] motion-reduce:animate-none">
              <Link href="/auth" className={`${LANDING_BUTTON_BASE} ${LANDING_PRIMARY_BUTTON}`}>
                ลงทะเบียนเข้าร่วมงาน
              </Link>
            </div>
            <div className="animate-[landing-fade-up_520ms_cubic-bezier(0.22,1,0.36,1)_540ms_both] motion-reduce:animate-none">
              <Link
                href="/?view=home"
                className={`${LANDING_BUTTON_BASE} ${LANDING_SECONDARY_BUTTON}`}
              >
                ดูกำหนดการ
              </Link>
            </div>
          </nav>
        </div>

        {/* Event Illustration: squid & bubble (Figma 574:1652 -> 537:819 & 537:820) */}
        <div
          ref={illustrationRef}
          aria-hidden="true"
          className={cn(
            "pointer-events-none relative h-[131px] w-full max-w-[402px] shrink-0 select-none will-change-transform",
            illustrationVisible
              ? "animate-[home-illustration-enter_620ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none"
              : "opacity-0 motion-reduce:opacity-100"
          )}
        >
          <div className="absolute top-0 left-0 h-[131px] w-[121px] animate-[home-squid-float_4.5s_ease-in-out_infinite] opacity-70 will-change-transform motion-reduce:animate-none">
            <Image
              src="/images/landing/squid.png"
              alt=""
              fill
              unoptimized
              className="object-cover"
            />
          </div>
          <div className="absolute top-0 left-[132px] size-[86px] animate-[home-bubble-float_5s_ease-in-out_infinite] will-change-transform motion-reduce:animate-none">
            <Image
              src="/images/landing/bubble.png"
              alt=""
              fill
              unoptimized
              className="object-cover"
            />
          </div>
        </div>

        {/* Contact / Social Media Links (Figma 574:1628) */}
        <ContactSection />

        {/* Shared Sponsor Footer (Figma 524:799) */}
        <SponsorFooter />
      </div>
    </div>
  );
}

function LostFoundQuickJumpButton({
  targetId = "lost-found-section",
}: {
  targetId?: string;
}) {
  function handleScrollToLostFound() {
    const target = document.getElementById(targetId);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <div className="w-full max-w-[402px] animate-[home-section-enter_500ms_cubic-bezier(0.22,1,0.36,1)_40ms_both] px-6 motion-reduce:animate-none">
      <button
        type="button"
        onClick={handleScrollToLostFound}
        className="group relative flex h-[48px] w-full cursor-pointer items-center justify-between gap-3 bg-lotus-pink px-4 py-2 text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-6px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-6px_0_0_var(--color-lotus-pink-shadow)] transition-[transform,filter] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:brightness-105 active:translate-y-0.5 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <Search className="size-5 shrink-0" aria-hidden="true" />
          <span className="truncate text-[16px] leading-[1.4] font-bold">เช็คของหาย</span>
          <span className="rounded-[2px] bg-deep-ocean/20 px-2 py-0.5 font-display text-[13px] leading-[1.2] font-bold whitespace-nowrap text-white">
            Lost &amp; Found
          </span>
        </span>
        <ArrowDown
          className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-y-0.5 motion-reduce:transition-none"
          aria-hidden="true"
        />
      </button>
    </div>
  );
}

/**
 * Guest Home View (Figma [GUEST] Home 611:12593).
 * Reached via "ดูกำหนดการ" on Landing; displays Back-only TopBar (no avatar),
 * Schedule, Lost & Found, Contact, and SponsorFooter with no bottom Navbar.
 */
function GuestHomeView({
  focusedStageSessionId,
  onClearFocusedStageSession,
}: {
  focusedStageSessionId: string | null;
  onClearFocusedStageSession: () => void;
}) {
  return (
    <div className="relative z-20 flex w-full flex-col items-center gap-6 pb-0">
      <TopBar time="Guest" backHref="/" sticky />

      <LostFoundQuickJumpButton />

      <div className="flex w-full flex-col items-center gap-8">
        <ScheduleSection />
        <StageActivitySection
          id="stage-activity-section"
          focusedSessionId={focusedStageSessionId}
          onClearFocusedSession={onClearFocusedStageSession}
        />
        <LostFoundSection id="lost-found-section" contactSectionId="contact-section" />
      </div>

      <ContactSection id="contact-section" />
      <SponsorFooter />
    </div>
  );
}

/** Authenticated User Home View (Figma [USER] Home 588:3849 / 611:7234 / 611:7811). */
function UserHomeView({
  user,
  focusedStageSessionId,
  onClearFocusedStageSession,
}: {
  user: UserProfile;
  focusedStageSessionId: string | null;
  onClearFocusedStageSession: () => void;
}) {
  return (
    <div className="relative z-20 flex w-full flex-col items-center gap-6 pb-[152px] lg:pb-0">
      <TopBar user={user} sticky />

      <LostFoundQuickJumpButton />

      <div className="flex w-full flex-col items-center gap-8">
        <ScheduleSection />
        <StageActivitySection
          id="stage-activity-section"
          focusedSessionId={focusedStageSessionId}
          onClearFocusedSession={onClearFocusedStageSession}
        />
        <LostFoundSection id="lost-found-section" contactSectionId="contact-section" />
      </div>

      <ContactSection id="contact-section" />
      <SponsorFooter />
    </div>
  );
}

function HomePageContent() {
  const { data: user } = useCurrentUser();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [focusedStageSessionId, setFocusedStageSessionId] = useState<string | null>(null);
  const isLoggedIn = Boolean(user);
  const showGuestHome = !isLoggedIn && searchParams.get("view") === "home";

  useEffect(() => {
    const hash = window.location.hash;
    if (
      hash !== "#contact-section" &&
      hash !== "#lost-found-section" &&
      hash !== "#stage-activity-section"
    ) {
      return;
    }

    const targetId = hash.slice(1);
    const frameId = window.requestAnimationFrame(() => {
      const target = document.getElementById(targetId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [isLoggedIn, showGuestHome]);

  function handleViewStageDetails(sessionId: string) {
    setFocusedStageSessionId(sessionId);
    const target = document.getElementById("stage-activity-section");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    router.push("/?view=home#stage-activity-section");
  }

  return (
    <main
      className={cn(
        "relative flex min-h-dvh w-full flex-1 flex-col items-center overflow-clip bg-deep-ocean text-white",
        isLoggedIn && "max-lg:-mb-28"
      )}
    >
      <UnderwaterBackdrop />
      <StageActivityPopup onViewDetails={handleViewStageDetails} />
      {user ? (
        <UserHomeView
          user={user}
          focusedStageSessionId={focusedStageSessionId}
          onClearFocusedStageSession={() => setFocusedStageSessionId(null)}
        />
      ) : showGuestHome ? (
        <GuestHomeView
          focusedStageSessionId={focusedStageSessionId}
          onClearFocusedStageSession={() => setFocusedStageSessionId(null)}
        />
      ) : (
        <GuestLandingView />
      )}
    </main>
  );
}

/**
 * Auth-aware Home Page client controller.
 * - Unauthenticated at `/`: renders `[GUEST] Landing` (Navbar hidden).
 * - Unauthenticated at `/?view=home`: renders `[GUEST] Home` with Back TopBar, Schedule, Lost & Found, Contact, Sponsors (Navbar hidden).
 * - Authenticated: renders `[USER] Home` with sticky greeting+avatar TopBar, Schedule, Lost & Found, Contact, Sponsors (Navbar visible).
 */
export function HomePageClient() {
  return (
    <Suspense
      fallback={
        <main className="relative flex min-h-dvh w-full flex-1 flex-col items-center overflow-clip bg-deep-ocean text-white">
          <UnderwaterBackdrop />
          <GuestLandingView />
        </main>
      }
    >
      <HomePageContent />
    </Suspense>
  );
}
