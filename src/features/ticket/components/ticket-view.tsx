"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { UnderwaterAmbience } from "@/components/layout/underwater-ambience";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { TopBar } from "@/features/landing/components/top-bar";
import { QaPixelLinkButton } from "@/features/qa/components/pixel-button";
import { JoinedQueueModal } from "@/features/qa/components/qa-modals";
import { MOCK_MY_TICKETS } from "@/features/workshop/mock-data";
import { cn } from "@/lib/utils";
import {
  getTicketMutationErrorMessage,
  useCancelQaTicket,
  useCancelWorkshopRegistration,
  useJoinQaQueue,
  useMyQaTicket,
  useMyWorkshopTicket,
  useQaSessions,
} from "../hooks/use-my-ticket";
import {
  DEFAULT_QA_GRACE_SECONDS,
  getPresetQaDisplayData,
  isTicketQaViewState,
  mapMyQaTicketToDisplayData,
  type MyWorkshopTicket,
  type TicketQaDisplayData,
  type TicketQaViewState,
} from "../types";
import { CancelQaDialog, CancelQaSuccessDialog } from "./cancel-qa-dialog";
import {
  CancelWorkshopDialog,
  CancelWorkshopSuccessDialog,
} from "./cancel-workshop-dialog";
import { TicketInfoCard } from "./ticket-info-card";
import { TicketQueueStatus } from "./ticket-queue-status";

const PRELOAD_TICKET_ASSETS = [
  "/images/qa/modal-close.svg",
  "/images/qa/circle-check-navy.svg",
  "/images/qa/triangle-alert.svg",
  "/images/qa/clock-alert.svg",
  "/images/qa/circle-check-pink.svg",
  "/images/qa/map-icon.svg",
  "/images/qa/notch-white-top.svg",
  "/images/qa/notch-blush-top.svg",
  "/images/qa/ticket-divider-line.svg",
  "/images/ticket/qa-notch-bottom.png",
  "/images/ticket/location-pin-white.svg",
  "/images/ticket/notice-clock.svg",
] as const;

export interface TicketViewProps {
  /** Optional demo override to preview Figma states without a live backend session. */
  demoMode?: boolean;
  initialWorkshopJoined?: boolean;
  initialQaState?: TicketQaViewState;
}

function TicketBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <div className="absolute inset-0 bg-blush-dawn" />
      <Image
        src="/images/ticket/background.png"
        alt=""
        fill
        priority
        unoptimized
        className="object-cover object-top"
      />
      <div className="relative mx-auto h-full w-full max-w-[402px]">
        <div className="absolute top-[799px] left-[-45px] h-[521px] w-[580px] animate-[landing-wave-sway_11s_ease-in-out_infinite_reverse] will-change-transform motion-reduce:animate-none">
          <Image
            src="/images/landing/ocean-border-2.png"
            alt=""
            width={580}
            height={521}
            unoptimized
            className="block size-full object-cover"
          />
        </div>
        <div className="absolute top-[-29px] left-[-90px] h-[828px] w-[795px] animate-[landing-wave-sway_8.5s_ease-in-out_infinite] will-change-transform motion-reduce:animate-none">
          <Image
            src="/images/landing/ocean-border-1.png"
            alt=""
            width={795}
            height={828}
            priority
            unoptimized
            className="block size-full object-cover"
          />
        </div>
      </div>
      <UnderwaterAmbience />
    </div>
  );
}

export function TicketView({
  demoMode = false,
  initialWorkshopJoined = false,
  initialQaState = "not_joined",
}: TicketViewProps) {
  const { data: user, isLoading: isAuthLoading } = useCurrentUser();
  const isAuthenticated = Boolean(user);
  const useLiveApi = !demoMode && isAuthenticated;

  const workshopQuery = useMyWorkshopTicket(useLiveApi);
  const qaQuery = useMyQaTicket(useLiveApi);
  const qaSessionsQuery = useQaSessions(useLiveApi);

  const cancelWorkshopMutation = useCancelWorkshopRegistration();
  const cancelQaMutation = useCancelQaTicket();
  const joinQaMutation = useJoinQaQueue();

  // Interactive demo/preview state
  const [demoWorkshopTickets, setDemoWorkshopTickets] = useState<MyWorkshopTicket[]>(() =>
    initialWorkshopJoined ? [...MOCK_MY_TICKETS] : [],
  );
  const [demoQaData, setDemoQaData] = useState<TicketQaDisplayData>(() =>
    getPresetQaDisplayData(initialQaState),
  );

  // Modal states
  const [ticketToCancel, setTicketToCancel] = useState<MyWorkshopTicket | null>(null);
  const [isCancelWorkshopSuccessOpen, setIsCancelWorkshopSuccessOpen] = useState(false);
  const [isCancelQaOpen, setIsCancelQaOpen] = useState(false);
  const [isCancelQaSuccessOpen, setIsCancelQaSuccessOpen] = useState(false);
  const [isJoinedQaSuccessOpen, setIsJoinedQaSuccessOpen] = useState(false);

  // Live 1-second tick for backend Q&A countdown (populated inside useEffect for Next.js prerender safety)
  const [nowTick, setNowTick] = useState<number | null>(null);
  const expiryRefetchedTicketRef = useRef<string | null>(null);

  // Warm browser image cache for modal & secondary state assets
  useEffect(() => {
    for (const src of PRELOAD_TICKET_ASSETS) {
      const img = new window.Image();
      img.src = src;
    }
  }, []);

  // Derive active Workshop tickets (sorted chronologically by backend)
  const activeWorkshopTickets: MyWorkshopTicket[] = useMemo(() => {
    if (demoMode) return demoWorkshopTickets;
    if (!useLiveApi) return [];
    return (workshopQuery.data ?? []).filter((ticket) => ticket.status === "registered");
  }, [demoMode, demoWorkshopTickets, useLiveApi, workshopQuery.data]);

  // Pick the active open Q&A session (or first scheduled session) as fallback for rejoin / location
  const fallbackSession = useMemo(() => {
    const sessions = qaSessionsQuery.data;
    if (!sessions || sessions.length === 0) return null;
    return sessions.find((s) => s.queue_is_open) ?? sessions[0];
  }, [qaSessionsQuery.data]);

  // Derive current Q&A ticket with drift-free server-clock-adjusted countdown
  const activeQaData: TicketQaDisplayData = useMemo(() => {
    if (demoMode) return demoQaData;
    if (!useLiveApi) {
      return {
        ...getPresetQaDisplayData("not_joined"),
        currentQueueNo: null,
        waitingCount: null,
      };
    }

    return mapMyQaTicketToDisplayData(qaQuery.data, {
      fallbackSession,
      clientNowMs: nowTick,
    });
  }, [demoMode, demoQaData, useLiveApi, qaQuery.data, fallbackSession, nowTick]);

  // Tick live countdown when in called or skipped state
  useEffect(() => {
    const isCountingDown =
      activeQaData.state === "called" || activeQaData.state === "skipped";
    if (!isCountingDown) return;

    const timerId = window.setInterval(() => {
      if (demoMode) {
        setDemoQaData((prev) => {
          if (prev.state !== "called" && prev.state !== "skipped") {
            return prev;
          }
          if (prev.remainingSeconds <= 1) {
            return {
              ...prev,
              state: "expired",
              canRejoin: true,
              remainingSeconds: 0,
            };
          }
          return {
            ...prev,
            remainingSeconds: prev.remainingSeconds - 1,
          };
        });
      } else {
        setNowTick(Date.now());
      }
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [activeQaData.state, demoMode]);

  // Sync with backend once when client countdown crosses 00:00 so lazy expiration & queue stats refresh
  useEffect(() => {
    if (!useLiveApi) return;
    const serverTicket = qaQuery.data?.qa_ticket;
    if (
      activeQaData.state === "expired" &&
      serverTicket &&
      serverTicket.display_status === "called" &&
      expiryRefetchedTicketRef.current !== serverTicket.ticket_id
    ) {
      expiryRefetchedTicketRef.current = serverTicket.ticket_id;
      void qaQuery.refetch();
    }
  }, [useLiveApi, activeQaData.state, qaQuery]);

  const isWorkshopLoading = !demoMode && (isAuthLoading || (useLiveApi && workshopQuery.isLoading));
  const isWorkshopError = useLiveApi && workshopQuery.isError && !workshopQuery.data;

  const isQaLoading = !demoMode && (isAuthLoading || (useLiveApi && qaQuery.isLoading));
  const isQaError = useLiveApi && qaQuery.isError && !qaQuery.data;

  const showUnauthenticatedPrompt = !demoMode && !isAuthLoading && !isAuthenticated;

  function handleConfirmCancelWorkshop() {
    if (!ticketToCancel) return;

    const registrationId = ticketToCancel.registration_id;

    if (demoMode || !useLiveApi) {
      setDemoWorkshopTickets((prev) =>
        prev.filter((ticket) => ticket.registration_id !== registrationId),
      );
      setTicketToCancel(null);
      setIsCancelWorkshopSuccessOpen(true);
      return;
    }

    cancelWorkshopMutation.mutate(registrationId, {
      onSuccess: () => {
        setTicketToCancel(null);
        setIsCancelWorkshopSuccessOpen(true);
      },
      onError: (error) => {
        toast.error(getTicketMutationErrorMessage(error, "cancel_workshop"));
      },
    });
  }

  function handleConfirmCancelQa() {
    if (!activeQaData.ticketId) return;

    if (demoMode || !useLiveApi) {
      setDemoQaData((prev) => ({
        ...prev,
        state: "not_joined",
        ticketId: null,
        userQueueNo: null,
        queuesAhead: 0,
        waitingCount: prev.waitingCount !== null ? Math.max(0, prev.waitingCount - 1) : null,
        canCancel: false,
        canRejoin: true,
      }));
      setIsCancelQaOpen(false);
      setIsCancelQaSuccessOpen(true);
      return;
    }

    cancelQaMutation.mutate(activeQaData.ticketId, {
      onSuccess: () => {
        setIsCancelQaOpen(false);
        setIsCancelQaSuccessOpen(true);
      },
      onError: (error) => {
        toast.error(getTicketMutationErrorMessage(error, "cancel_qa"));
      },
    });
  }

  function handleRejoinQa() {
    if (demoMode || !useLiveApi) {
      setDemoQaData((prev) => {
        const baseCurrent = prev.currentQueueNo ?? 70;
        const nextQueueNo = baseCurrent + 2;
        return {
          ...prev,
          state: "waiting",
          ticketId: `demo-qa-ticket-${nextQueueNo}`,
          userQueueNo: nextQueueNo,
          queuesAhead: 2,
          waitingCount: (prev.waitingCount ?? 0) + 1,
          canCancel: true,
          canRejoin: false,
          remainingSeconds: DEFAULT_QA_GRACE_SECONDS,
        };
      });
      setIsJoinedQaSuccessOpen(true);
      return;
    }

    const sessionId = activeQaData.sessionId ?? fallbackSession?.id;
    if (!sessionId) {
      toast.error("ไม่พบรอบ Q&A ที่เปิดรับคิวในขณะนี้");
      return;
    }

    joinQaMutation.mutate(sessionId, {
      onSuccess: () => {
        expiryRefetchedTicketRef.current = null;
        setIsJoinedQaSuccessOpen(true);
      },
      onError: (error) => {
        toast.error(getTicketMutationErrorMessage(error, "join_qa"));
      },
    });
  }

  return (
    <main
      className={cn(
        "relative flex min-h-dvh w-full flex-1 flex-col items-center overflow-clip bg-deep-ocean text-white",
        isAuthenticated ? "max-lg:-mb-28 pb-[152px] lg:pb-16" : "pb-16",
      )}
    >
      <TicketBackdrop />

      <div className="relative z-20 flex w-full flex-col items-center gap-6">
        <TopBar
          user={user}
          time={showUnauthenticatedPrompt ? "Guest" : "Back"}
          backHref="/"
          sticky
        />

        <div className="flex w-full max-w-[402px] flex-col items-center gap-8">
          <h1 className="w-full animate-[home-section-enter_480ms_cubic-bezier(0.22,1,0.36,1)_60ms_both] text-center font-display text-[48px] leading-[1.2] font-bold tracking-[0.96px] text-white motion-reduce:animate-none">
            My Ticket
          </h1>

          {showUnauthenticatedPrompt ? (
            <div className="w-full animate-[home-card-enter_480ms_cubic-bezier(0.22,1,0.36,1)_100ms_both] px-6 will-change-transform motion-reduce:animate-none">
              <div className="flex w-full flex-col items-center gap-3 rounded-2xl border border-dreamy-sky/35 bg-deep-ocean/80 p-4 text-center backdrop-blur-sm">
                <p className="text-[14px] leading-[1.6] font-bold text-white">
                  เข้าสู่ระบบเพื่อดูบัตร Workshop และบัตรคิว Q&amp;A ของคุณ
                </p>
                <QaPixelLinkButton href="/auth?tab=login" color="pink" size="sm">
                  เข้าสู่ระบบ
                </QaPixelLinkButton>
              </div>
            </div>
          ) : null}

          <div className="flex w-full flex-col items-start gap-10">
            {/* Workshop Section (Figma 611:13298 / 611:13420) */}
            <section
              aria-labelledby="my-ticket-workshop-heading"
              className="flex w-full flex-col items-center gap-8 px-6"
            >
              <div className="flex w-full flex-col items-start gap-4">
                <h2
                  id="my-ticket-workshop-heading"
                  className="w-full animate-[home-section-enter_480ms_cubic-bezier(0.22,1,0.36,1)_100ms_both] text-[32px] leading-[1.2] font-bold tracking-[0.48px] text-white motion-reduce:animate-none"
                >
                  Workshop
                </h2>
                <div className="w-full animate-[home-card-enter_520ms_cubic-bezier(0.22,1,0.36,1)_160ms_both] will-change-transform motion-reduce:animate-none">
                  {isWorkshopLoading || isWorkshopError || activeWorkshopTickets.length === 0 ? (
                    <TicketInfoCard
                      ticket={null}
                      isLoading={isWorkshopLoading}
                      isError={isWorkshopError}
                      onRetry={() => void workshopQuery.refetch()}
                    />
                  ) : (
                    <ul
                      aria-label="รายการบัตร Workshop ที่ลงทะเบียนไว้"
                      className="flex w-full flex-col items-center gap-6"
                    >
                      {activeWorkshopTickets.map((ticket) => (
                        <li key={ticket.registration_id} className="w-full">
                          <TicketInfoCard
                            ticket={ticket}
                            onCancel={() => setTicketToCancel(ticket)}
                            isCancelling={
                              cancelWorkshopMutation.isPending &&
                              cancelWorkshopMutation.variables === ticket.registration_id
                            }
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="w-full animate-[landing-fade-up_480ms_cubic-bezier(0.22,1,0.36,1)_220ms_both] motion-reduce:animate-none">
                <QaPixelLinkButton href="/workshops" color="white" size="md" className="w-full">
                  ไปหน้า Workshop
                </QaPixelLinkButton>
              </div>
            </section>

            {/* Q&A Section (Figma 611:13304 / 611:13445) */}
            <section
              aria-labelledby="my-ticket-qa-heading"
              className="flex w-full flex-col items-start gap-8 px-6"
            >
              <div className="flex w-full flex-col items-start gap-4">
                <ScrollReveal className="w-full" delayMs={40}>
                  <h2
                    id="my-ticket-qa-heading"
                    className="w-full text-[32px] leading-[1.2] font-bold tracking-[0.48px] text-white"
                  >
                    Q&amp;A
                  </h2>
                </ScrollReveal>
                <ScrollReveal
                  className="w-full"
                  delayMs={100}
                  animationClassName="animate-[home-card-enter_520ms_cubic-bezier(0.22,1,0.36,1)_both]"
                >
                  <TicketQueueStatus
                    data={activeQaData}
                    onCancelClick={() => setIsCancelQaOpen(true)}
                    onRejoinClick={handleRejoinQa}
                    isLoading={isQaLoading}
                    isError={isQaError}
                    onRetry={() => void qaQuery.refetch()}
                    isCancelling={cancelQaMutation.isPending}
                    isJoining={joinQaMutation.isPending}
                  />
                </ScrollReveal>
              </div>

              <ScrollReveal
                className="w-full"
                delayMs={150}
                animationClassName="animate-[landing-fade-up_480ms_cubic-bezier(0.22,1,0.36,1)_both]"
              >
                <QaPixelLinkButton href="/qa" color="white" size="md" className="w-full">
                  ไปหน้า Q&amp;A
                </QaPixelLinkButton>
              </ScrollReveal>
            </section>
          </div>
        </div>
      </div>

      {/* Workshop cancellation modals (Figma 611:13551 & 611:13571) */}
      <CancelWorkshopDialog
        open={ticketToCancel !== null}
        onOpenChange={(open) => {
          if (!open) setTicketToCancel(null);
        }}
        onConfirmCancel={handleConfirmCancelWorkshop}
        isPending={cancelWorkshopMutation.isPending}
        ticket={ticketToCancel}
      />
      <CancelWorkshopSuccessDialog
        open={isCancelWorkshopSuccessOpen}
        onOpenChange={setIsCancelWorkshopSuccessOpen}
      />

      {/* Q&A cancellation & rejoin modals (Figma 611:13599, 611:13619 & 611:13608) */}
      <CancelQaDialog
        open={isCancelQaOpen}
        onOpenChange={setIsCancelQaOpen}
        onConfirmCancel={handleConfirmCancelQa}
        isPending={cancelQaMutation.isPending}
      />
      <CancelQaSuccessDialog
        open={isCancelQaSuccessOpen}
        onOpenChange={setIsCancelQaSuccessOpen}
      />
      <JoinedQueueModal
        open={isJoinedQaSuccessOpen}
        onOpenChange={setIsJoinedQaSuccessOpen}
      />
    </main>
  );
}

/**
 * Route-aware wrapper supporting optional preview query parameters:
 * - `?demo=joined` or `?demo=not_joined`
 * - `?workshop=joined|not_joined`
 * - `?qa=waiting|not_joined|called|skipped|expired|checked_in`
 * Without preview params, authenticated users receive live backend & SSE data.
 */
export function TicketViewWithParams() {
  const searchParams = useSearchParams();
  const demo = searchParams.get("demo");
  const rawQa = searchParams.get("qa");
  const rawWorkshop = searchParams.get("workshop");

  const hasPreviewParams = Boolean(demo || rawQa || rawWorkshop);
  const initialWorkshopJoined =
    rawWorkshop === "joined"
      ? true
      : rawWorkshop === "not_joined"
        ? false
        : demo === "joined";
  const initialQaState: TicketQaViewState = isTicketQaViewState(rawQa)
    ? rawQa
    : demo === "joined"
      ? "waiting"
      : "not_joined";

  const viewKey = hasPreviewParams
    ? `demo-${String(initialWorkshopJoined)}-${initialQaState}`
    : "live";

  return (
    <TicketView
      key={viewKey}
      demoMode={hasPreviewParams}
      initialWorkshopJoined={initialWorkshopJoined}
      initialQaState={initialQaState}
    />
  );
}
