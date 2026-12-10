"use client";

import { useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { UnderwaterAmbience } from "@/components/layout/underwater-ambience";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import {
  getQaSessionTickets,
  type AdminQaTicketLogItem,
  type PublicQaSession,
} from "@/features/qa/api/qa.api";
import { useQaSessions } from "@/features/qa/hooks/use-qa";
import {
  QA_CHECKIN_WINDOW_SECONDS,
  formatQueueNumber,
} from "@/features/qa/types";
import { ApiError } from "@/lib/api";
import {
  adminQaQueueQueryKey,
  adminQaTicketsBaseKey,
  useAdminQaQueue,
  useAdminQaQueueStream,
  useAdminQaTicketLog,
  useCallNextQaTicket,
  useJoinQaTicket,
  useToggleQaSessionStatus,
} from "../hooks/use-admin-qa";
import {
  AdminQaCategoryTabs,
  AdminQaPixelButton,
  AdminQaToggleButton,
  type AdminQaTab,
} from "./admin-qa-controls";
import { AdminQaLogView } from "./admin-qa-log-view";
import {
  AdminQaResultModal,
  type AdminQaModalKind,
} from "./admin-qa-modals";
import {
  AdminQaQueueView,
  type AdminLateQueueItem,
  type AdminSkippedQueueItem,
} from "./admin-qa-queue-view";

const LOG_PAGE_SIZE = 8;

const PREVIEW_LOG_TICKETS: AdminQaTicketLogItem[] = [
  {
    id: "preview-018",
    session_id: "preview-session",
    user_id: "a3f9c21e-0000-4000-8000-000000000018",
    queue_no: 18,
    status: "joined",
    display_status: "joined",
    in_grace_zone: false,
    created_at: "2026-11-12T10:12:04+07:00",
    called_at: "2026-11-12T10:41:19+07:00",
    call_expires_at: "2026-11-12T10:44:19+07:00",
    grace_at: null,
    joined_at: "2026-11-12T10:41:19+07:00",
    skipped_at: null,
    cancelled_at: null,
    updated_at: "2026-11-12T10:41:19+07:00",
  },
  {
    id: "preview-019",
    session_id: "preview-session",
    user_id: "b7g2d34f-0000-4000-8000-000000000019",
    queue_no: 19,
    status: "joined",
    display_status: "joined",
    in_grace_zone: false,
    created_at: "2026-11-12T10:15:22+07:00",
    called_at: "2026-11-12T10:42:20+07:00",
    call_expires_at: "2026-11-12T10:45:20+07:00",
    grace_at: null,
    joined_at: "2026-11-12T10:42:30+07:00",
    skipped_at: null,
    cancelled_at: null,
    updated_at: "2026-11-12T10:42:30+07:00",
  },
  {
    id: "preview-020",
    session_id: "preview-session",
    user_id: "c8h5e45g-0000-4000-8000-000000000020",
    queue_no: 20,
    status: "skipped",
    display_status: "skipped",
    in_grace_zone: false,
    created_at: "2026-11-12T10:18:56+07:00",
    called_at: "2026-11-12T10:43:05+07:00",
    call_expires_at: "2026-11-12T10:46:05+07:00",
    grace_at: "2026-11-12T10:43:45+07:00",
    joined_at: null,
    skipped_at: "2026-11-12T10:43:45+07:00",
    cancelled_at: null,
    updated_at: "2026-11-12T10:43:45+07:00",
  },
  {
    id: "preview-021",
    session_id: "preview-session",
    user_id: "d9i6f56h-0000-4000-8000-000000000021",
    queue_no: 21,
    status: "joined",
    display_status: "joined",
    in_grace_zone: false,
    created_at: "2026-11-12T10:21:30+07:00",
    called_at: "2026-11-12T10:44:16+07:00",
    call_expires_at: "2026-11-12T10:47:16+07:00",
    grace_at: null,
    joined_at: "2026-11-12T10:45:00+07:00",
    skipped_at: null,
    cancelled_at: null,
    updated_at: "2026-11-12T10:45:00+07:00",
  },
  {
    id: "preview-022",
    session_id: "preview-session",
    user_id: "e0j7g67i-0000-4000-8000-000000000022",
    queue_no: 22,
    status: "joined",
    display_status: "joined",
    in_grace_zone: false,
    created_at: "2026-11-12T10:25:47+07:00",
    called_at: "2026-11-12T10:45:30+07:00",
    call_expires_at: "2026-11-12T10:48:30+07:00",
    grace_at: null,
    joined_at: "2026-11-12T10:46:12+07:00",
    skipped_at: null,
    cancelled_at: null,
    updated_at: "2026-11-12T10:46:12+07:00",
  },
  {
    id: "preview-023",
    session_id: "preview-session",
    user_id: "f1k8h78j-0000-4000-8000-000000000023",
    queue_no: 23,
    status: "grace",
    display_status: "called",
    in_grace_zone: true,
    created_at: "2026-11-12T10:30:15+07:00",
    called_at: "2026-11-12T10:46:45+07:00",
    call_expires_at: "2026-11-12T10:49:45+07:00",
    grace_at: "2026-11-12T10:47:28+07:00",
    joined_at: null,
    skipped_at: null,
    cancelled_at: null,
    updated_at: "2026-11-12T10:47:28+07:00",
  },
  {
    id: "preview-024",
    session_id: "preview-session",
    user_id: "g2l9i89k-0000-4000-8000-000000000024",
    queue_no: 24,
    status: "called",
    display_status: "called",
    in_grace_zone: false,
    created_at: "2026-11-12T10:35:59+07:00",
    called_at: "2026-11-12T10:47:55+07:00",
    call_expires_at: "2026-11-12T10:50:55+07:00",
    grace_at: null,
    joined_at: null,
    skipped_at: null,
    cancelled_at: null,
    updated_at: "2026-11-12T10:48:55+07:00",
  },
  {
    id: "preview-025",
    session_id: "preview-session",
    user_id: "h3m0j90l-0000-4000-8000-000000000025",
    queue_no: 25,
    status: "waiting",
    display_status: "waiting",
    in_grace_zone: false,
    created_at: "2026-11-12T10:40:03+07:00",
    called_at: "2026-11-12T10:48:12+07:00",
    call_expires_at: null,
    grace_at: null,
    joined_at: null,
    skipped_at: null,
    cancelled_at: null,
    updated_at: "2026-11-12T10:50:00+07:00",
  },
];

function getFinishedStorageKey(sessionId: string): string {
  return `opencom:admin-qa:finished-late:${sessionId}`;
}

function readFinishedLateIds(sessionId: string): string[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(getFinishedStorageKey(sessionId));
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter((value): value is string => typeof value === "string")
      : [];
  } catch {
    return [];
  }
}

function writeFinishedLateIds(sessionId: string, ids: string[]): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(
      getFinishedStorageKey(sessionId),
      JSON.stringify(ids),
    );
  } catch {
    // Ignore storage quota errors
  }
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`;
  }
  return value;
}

function downloadTicketsCsv(
  tickets: AdminQaTicketLogItem[],
  sessionName: string,
): void {
  const header = [
    "Queue",
    "User ID",
    "Status",
    "Created At",
    "Called At",
    "Updated At",
  ];
  const rows = tickets.map((ticket) => [
    formatQueueNumber(ticket.queue_no),
    ticket.user_id,
    ticket.in_grace_zone ? "grace" : ticket.display_status,
    ticket.created_at,
    ticket.called_at ?? "",
    ticket.updated_at,
  ]);

  const csvBody = [header, ...rows]
    .map((cols) => cols.map(escapeCsvCell).join(","))
    .join("\r\n");

  const blob = new Blob([`\uFEFF${csvBody}`], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const safeSlug =
    sessionName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "qa-session";
  const dateStamp = new Date().toISOString().slice(0, 10);

  const link = document.createElement("a");
  link.href = url;
  link.download = `opencom-qa-log-${safeSlug}-${dateStamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function computeRemainingSeconds(
  expiresAtIso: string | null | undefined,
  nowMs: number,
  clockOffsetMs: number,
): number {
  if (!expiresAtIso || nowMs === 0) {
    return 0;
  }
  const expiresAtMs = Date.parse(expiresAtIso);
  if (Number.isNaN(expiresAtMs)) {
    return 0;
  }
  return Math.max(0, Math.ceil((expiresAtMs - (nowMs + clockOffsetMs)) / 1000));
}

function selectDefaultSession(
  sessions: PublicQaSession[] | undefined,
): PublicQaSession | null {
  if (!sessions || sessions.length === 0) {
    return null;
  }
  return sessions.find((session) => session.queue_is_open) ?? sessions[0] ?? null;
}

function AdminQaBackground({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex min-h-dvh w-full flex-1 flex-col items-center overflow-x-clip bg-deep-ocean">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden select-none"
      >
        <Image
          src="/images/admin-qa/admin-qa-bg.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <UnderwaterAmbience />
      </div>
      <div className="relative z-20 flex w-full max-w-[1200px] flex-1 flex-col items-center px-4 pt-6 pb-32 sm:px-6 sm:pt-8 lg:pt-[144px] lg:pb-12 xl:px-0 xl:pt-[160px]">
        {children}
      </div>
    </main>
  );
}

/**
 * Interactive local preview matching Figma states 1:1 (`?preview=true`).
 */
function AdminQaPreviewPage({
  initialTab,
  initialModal,
}: {
  initialTab: AdminQaTab;
  initialModal: AdminQaModalKind | null;
}) {
  const [activeTab, setActiveTab] = useState<AdminQaTab>(initialTab);
  const [queueIsOpen, setQueueIsOpen] = useState(true);
  const [currentQueueNo, setCurrentQueueNo] = useState<number | null>(69);
  const [currentRemaining, setCurrentRemaining] = useState(162); // 02:42
  const [waitingQueue, setWaitingQueue] = useState<number[]>(
    Array.from({ length: 15 }, (_, index) => 70 + index),
  );
  const [skippedTickets, setSkippedTickets] = useState<AdminSkippedQueueItem[]>([
    { ticketId: "preview-skip-67", queueNo: 67, remainingSeconds: 18, totalSeconds: 180 },
    { ticketId: "preview-skip-68", queueNo: 68, remainingSeconds: 72, totalSeconds: 180 },
  ]);
  const [lateTickets, setLateTickets] = useState<AdminLateQueueItem[]>([
    { ticketId: "preview-late-64", queueNo: 64, arrivedAt: "2026-11-12T10:35:00+07:00" },
    { ticketId: "preview-late-65", queueNo: 65, arrivedAt: "2026-11-12T10:37:00+07:00" },
    { ticketId: "preview-late-66", queueNo: 66, arrivedAt: "2026-11-12T10:39:00+07:00" },
  ]);
  const [search, setSearch] = useState("");
  const [modalState, setModalState] = useState<{
    kind: AdminQaModalKind | null;
    queueNo: number | null;
  }>({
    kind: initialModal,
    queueNo: initialModal ? 69 : null,
  });

  const filteredPreviewLogs = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return PREVIEW_LOG_TICKETS;
    }
    return PREVIEW_LOG_TICKETS.filter((ticket) => {
      const padded = formatQueueNumber(ticket.queue_no);
      return (
        padded.includes(query) ||
        String(ticket.queue_no).includes(query) ||
        ticket.user_id.toLowerCase().includes(query)
      );
    });
  }, [search]);

  function handleJoinCurrent() {
    if (currentQueueNo === null) return;
    const joinedNo = currentQueueNo;
    const [nextNo, ...rest] = waitingQueue;
    setCurrentQueueNo(nextNo ?? null);
    setCurrentRemaining(nextNo !== undefined ? QA_CHECKIN_WINDOW_SECONDS : 0);
    setWaitingQueue(rest);
    setModalState({ kind: "joined", queueNo: joinedNo });
  }

  function handleSkipOrCallNext() {
    const skippedNo = currentQueueNo;
    const [nextNo, ...rest] = waitingQueue;
    if (skippedNo !== null && currentRemaining > 0) {
      setSkippedTickets((prev) => [
        ...prev,
        {
          ticketId: `preview-skip-${skippedNo}`,
          queueNo: skippedNo,
          remainingSeconds: currentRemaining,
          totalSeconds: QA_CHECKIN_WINDOW_SECONDS,
        },
      ]);
    }
    setCurrentQueueNo(nextNo ?? null);
    setCurrentRemaining(nextNo !== undefined ? QA_CHECKIN_WINDOW_SECONDS : 0);
    setWaitingQueue(rest);
    if (skippedNo !== null) {
      setModalState({ kind: "skipped", queueNo: skippedNo });
    }
  }

  function handleMarkSkippedArrived(ticketId: string, queueNo: number) {
    setSkippedTickets((prev) => prev.filter((item) => item.ticketId !== ticketId));
    setLateTickets((prev) => [
      ...prev,
      { ticketId, queueNo, arrivedAt: new Date().toISOString() },
    ]);
  }

  function handleFinishLate(ticketId: string, queueNo: number) {
    setLateTickets((prev) => prev.filter((item) => item.ticketId !== ticketId));
    setModalState({ kind: "finish", queueNo });
  }

  return (
    <AdminQaBackground>
      <div className="flex w-full flex-col items-center gap-5 sm:gap-8">
        <header className="flex w-full flex-col gap-4 sm:gap-5 lg:flex-row lg:items-center lg:justify-between">
          <h1 className="text-center font-display font-bold leading-[1.2] tracking-[1.8px] whitespace-nowrap text-white sm:text-left sm:tracking-[2.88px]">
            <span className="text-[44px] sm:text-[72px]">Q</span>
            <span className="text-[44px] text-lotus-pink sm:text-[72px]">&amp;</span>
            <span className="text-[44px] sm:text-[72px]">A </span>
            <span className="text-[30px] tracking-[0.6px] sm:text-[48px] sm:tracking-[0.96px]">
              Control
            </span>
          </h1>

          <div className="flex w-full flex-col items-center gap-4 sm:w-auto sm:flex-row sm:flex-wrap sm:gap-6 lg:gap-8">
            <AdminQaCategoryTabs
              activeTab={activeTab}
              logCount={88}
              onChange={setActiveTab}
            />
            <AdminQaToggleButton
              isOpen={queueIsOpen}
              onToggle={setQueueIsOpen}
            />
          </div>
        </header>

        {activeTab === "queue" ? (
          <AdminQaQueueView
            currentQueueNo={currentQueueNo}
            currentRemainingSeconds={currentRemaining}
            graceTotalSeconds={QA_CHECKIN_WINDOW_SECONDS}
            waitingCount={waitingQueue.length}
            nextQueueNos={waitingQueue.slice(0, 5)}
            skippedTickets={skippedTickets}
            lateTickets={lateTickets}
            onJoinCurrent={handleJoinCurrent}
            onSkipOrCallNext={handleSkipOrCallNext}
            onMarkSkippedArrived={handleMarkSkippedArrived}
            onFinishLate={handleFinishLate}
          />
        ) : (
          <AdminQaLogView
            tickets={filteredPreviewLogs}
            totalFiltered={filteredPreviewLogs.length}
            sessionTotal={88}
            page={1}
            totalPages={1}
            search={search}
            onSearchChange={setSearch}
            onPageChange={() => {}}
            onDownloadCsv={() =>
              downloadTicketsCsv(filteredPreviewLogs, "preview")
            }
          />
        )}
      </div>

      <AdminQaResultModal
        kind={modalState.kind}
        queueNo={modalState.queueNo}
        onClose={() => setModalState({ kind: null, queueNo: null })}
      />
    </AdminQaBackground>
  );
}

/**
 * Live Admin Q&A Control page connected to `/api/qa/*` REST + SSE endpoints.
 */
function LiveAdminQaControlPage({
  initialTab,
}: {
  initialTab: AdminQaTab;
}) {
  const queryClient = useQueryClient();
  const { data: currentUser, isLoading: isAuthLoading } = useCurrentUser();
  const isAdmin = currentUser?.role === "admin";

  const {
    data: sessions,
    isLoading: isSessionsLoading,
    error: sessionsError,
    refetch: refetchSessions,
  } = useQaSessions();

  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminQaTab>(initialTab);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [logPage, setLogPage] = useState(1);
  const [isExportingCsv, setIsExportingCsv] = useState(false);
  const [arrivingTicketId, setArrivingTicketId] = useState<string | null>(null);
  const [modalState, setModalState] = useState<{
    kind: AdminQaModalKind | null;
    queueNo: number | null;
  }>({ kind: null, queueNo: null });

  const [localLateBySession, setLocalLateBySession] = useState<
    Record<string, AdminLateQueueItem[]>
  >({});
  const [finishedLateBySession, setFinishedLateBySession] = useState<
    Record<string, string[]>
  >({});

  // Debounce search input for Log tab API calls
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setLogPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const activeSession = useMemo(() => {
    if (!sessions || sessions.length === 0) {
      return null;
    }
    if (selectedSessionId) {
      const found = sessions.find((session) => session.id === selectedSessionId);
      if (found) {
        return found;
      }
    }
    return selectDefaultSession(sessions);
  }, [sessions, selectedSessionId]);

  const activeSessionId = activeSession?.id ?? null;

  // Hydrate persisted finished late IDs when activeSessionId changes
  useEffect(() => {
    if (!activeSessionId) {
      return;
    }
    const stored = readFinishedLateIds(activeSessionId);
    setFinishedLateBySession((prev) =>
      prev[activeSessionId] !== undefined
        ? prev
        : { ...prev, [activeSessionId]: stored },
    );
  }, [activeSessionId]);

  const {
    data: queueView,
    isLoading: isQueueLoading,
    error: queueError,
  } = useAdminQaQueue(activeSessionId, isAdmin);

  const { clockOffsetMs } = useAdminQaQueueStream(activeSessionId, isAdmin);

  // Fetch paginated log tickets for the Log tab (and keep session_total fresh for badge)
  const {
    data: ticketLogData,
    isLoading: isLogLoading,
    error: ticketLogError,
  } = useAdminQaTicketLog(
    activeSessionId,
    {
      search: activeTab === "log" ? debouncedSearch || undefined : undefined,
      page: activeTab === "log" ? logPage : 1,
      pageSize: LOG_PAGE_SIZE,
    },
    isAdmin && Boolean(activeSessionId),
  );

  // Fetch joined tickets for restoring late arrivals (`grace_at !== null && status === "joined"`)
  const { data: joinedTicketsData } = useAdminQaTicketLog(
    activeSessionId,
    {
      status: "joined",
      page: 1,
      pageSize: 500,
    },
    isAdmin && Boolean(activeSessionId),
  );

  const toggleStatusMutation = useToggleQaSessionStatus();
  const callNextMutation = useCallNextQaTicket();
  const joinTicketMutation = useJoinQaTicket();

  // Single 1-second timer driving both spotlight countdown and skipped progress bars
  const hasTickingTickets = Boolean(
    queueView?.current_called || (queueView?.holding_tickets.length ?? 0) > 0,
  );
  const [nowMs, setNowMs] = useState(0);
  const expiredRefetchSetRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (!hasTickingTickets) {
      return;
    }

    const tick = () => {
      setNowMs(Date.now());
    };
    const initId = window.setTimeout(tick, 0);
    const intervalId = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(initId);
      window.clearInterval(intervalId);
    };
  }, [hasTickingTickets]);

  const effectiveNowMs = nowMs;

  const graceTotalSeconds =
    queueView?.session.call_grace_seconds ??
    activeSession?.call_grace_seconds ??
    QA_CHECKIN_WINDOW_SECONDS;

  const currentCalled = queueView?.current_called ?? null;
  const currentRemainingSeconds = currentCalled
    ? computeRemainingSeconds(
        currentCalled.call_expires_at,
        effectiveNowMs,
        clockOffsetMs,
      )
    : 0;

  const isCurrentStillUnexpired =
    Boolean(currentCalled) &&
    (effectiveNowMs === 0 || currentRemainingSeconds > 0);

  const skippedTickets: AdminSkippedQueueItem[] = useMemo(() => {
    if (!queueView?.holding_tickets.length) {
      return [];
    }
    return queueView.holding_tickets
      .map((entry) => ({
        ticketId: entry.ticket_id,
        queueNo: entry.queue_no,
        remainingSeconds:
          effectiveNowMs === 0
            ? graceTotalSeconds
            : computeRemainingSeconds(
                entry.call_expires_at,
                effectiveNowMs,
                clockOffsetMs,
              ),
        totalSeconds: graceTotalSeconds,
      }))
      .filter((entry) => effectiveNowMs === 0 || entry.remainingSeconds > 0);
  }, [queueView?.holding_tickets, effectiveNowMs, clockOffsetMs, graceTotalSeconds]);

  // Re-sync queue snapshot automatically whenever spotlight or any holding ticket hits 0s
  useEffect(() => {
    if (!activeSessionId || !queueView || effectiveNowMs === 0) {
      return;
    }

    const newlyExpiredIds: string[] = [];
    if (
      queueView.current_called &&
      computeRemainingSeconds(
        queueView.current_called.call_expires_at,
        effectiveNowMs,
        clockOffsetMs,
      ) <= 0
    ) {
      newlyExpiredIds.push(queueView.current_called.ticket_id);
    }

    for (const holding of queueView.holding_tickets) {
      if (
        computeRemainingSeconds(
          holding.call_expires_at,
          effectiveNowMs,
          clockOffsetMs,
        ) <= 0
      ) {
        newlyExpiredIds.push(holding.ticket_id);
      }
    }

    const unseen = newlyExpiredIds.filter(
      (id) => !expiredRefetchSetRef.current.has(id),
    );
    if (unseen.length > 0) {
      for (const id of unseen) {
        expiredRefetchSetRef.current.add(id);
      }
      void queryClient.invalidateQueries({
        queryKey: adminQaQueueQueryKey(activeSessionId),
      });
      void queryClient.invalidateQueries({
        queryKey: adminQaTicketsBaseKey(activeSessionId),
      });
    }
  }, [activeSessionId, queueView, effectiveNowMs, clockOffsetMs, queryClient]);

  // Combine backend joined-from-grace tickets + immediate local late arrivals, excluding finished
  const lateTickets: AdminLateQueueItem[] = useMemo(() => {
    if (!activeSessionId) {
      return [];
    }
    const finishedSet = new Set(finishedLateBySession[activeSessionId] ?? []);
    const byId = new Map<string, AdminLateQueueItem>();

    for (const ticket of joinedTicketsData?.tickets ?? []) {
      if (ticket.grace_at && ticket.status === "joined" && !finishedSet.has(ticket.id)) {
        byId.set(ticket.id, {
          ticketId: ticket.id,
          queueNo: ticket.queue_no,
          arrivedAt: ticket.joined_at ?? ticket.updated_at,
        });
      }
    }

    for (const localItem of localLateBySession[activeSessionId] ?? []) {
      if (!finishedSet.has(localItem.ticketId) && !byId.has(localItem.ticketId)) {
        byId.set(localItem.ticketId, localItem);
      }
    }

    return Array.from(byId.values()).sort(
      (a, b) => Date.parse(a.arrivedAt) - Date.parse(b.arrivedAt),
    );
  }, [
    activeSessionId,
    finishedLateBySession,
    joinedTicketsData?.tickets,
    localLateBySession,
  ]);

  const queueIsOpen =
    queueView?.session.queue_is_open ?? activeSession?.queue_is_open ?? false;
  const logBadgeCount = ticketLogData?.session_total ?? 0;

  const handleToggleQueueOpen = useCallback(
    (nextOpen: boolean) => {
      if (!activeSessionId) return;
      toggleStatusMutation.mutate(
        { sessionId: activeSessionId, queueIsOpen: nextOpen },
        {
          onSuccess: (updated) => {
            toast.success(
              updated.queue_is_open
                ? "เปิดรับสมัครคิว Q&A แล้ว"
                : "ปิดรับสมัครคิว Q&A แล้ว",
            );
          },
          onError: (error) => {
            const message =
              error instanceof ApiError
                ? error.message
                : "ไม่สามารถเปลี่ยนสถานะรับสมัครได้";
            toast.error(message);
          },
        },
      );
    },
    [activeSessionId, toggleStatusMutation],
  );

  const handleJoinCurrent = useCallback(() => {
    if (!activeSessionId || !currentCalled) return;
    const targetQueueNo = currentCalled.queue_no;

    joinTicketMutation.mutate(
      {
        sessionId: activeSessionId,
        ticketId: currentCalled.ticket_id,
        autoCallNext: true,
      },
      {
        onSuccess: () => {
          setModalState({ kind: "joined", queueNo: targetQueueNo });
        },
        onError: (error) => {
          const message =
            error instanceof ApiError
              ? error.message
              : "ไม่สามารถยืนยันเข้าคิวได้";
          toast.error(message);
          void queryClient.invalidateQueries({
            queryKey: adminQaQueueQueryKey(activeSessionId),
          });
        },
      },
    );
  }, [activeSessionId, currentCalled, joinTicketMutation, queryClient]);

  const handleSkipOrCallNext = useCallback(() => {
    if (!activeSessionId) return;
    const skippedQueueNo = isCurrentStillUnexpired
      ? (currentCalled?.queue_no ?? null)
      : null;

    callNextMutation.mutate(
      {
        sessionId: activeSessionId,
        expectedCurrentTicketId: isCurrentStillUnexpired
          ? (currentCalled?.ticket_id ?? null)
          : undefined,
      },
      {
        onSuccess: (updatedView) => {
          if (skippedQueueNo !== null) {
            setModalState({ kind: "skipped", queueNo: skippedQueueNo });
          } else if (updatedView.current_called) {
            toast.success(
              `กำลังเรียกคิว ${formatQueueNumber(updatedView.current_called.queue_no)}`,
            );
          } else {
            toast.info("ไม่มีคิวรอในขณะนี้");
          }
        },
        onError: (error) => {
          const message =
            error instanceof ApiError
              ? error.message
              : "ไม่สามารถข้ามหรือเรียกคิวถัดไปได้";
          toast.error(message);
          void queryClient.invalidateQueries({
            queryKey: adminQaQueueQueryKey(activeSessionId),
          });
        },
      },
    );
  }, [
    activeSessionId,
    isCurrentStillUnexpired,
    currentCalled,
    callNextMutation,
    queryClient,
  ]);

  const handleMarkSkippedArrived = useCallback(
    (ticketId: string, queueNo: number) => {
      if (!activeSessionId) return;
      setArrivingTicketId(ticketId);

      joinTicketMutation.mutate(
        {
          sessionId: activeSessionId,
          ticketId,
          autoCallNext: false,
        },
        {
          onSuccess: () => {
            setLocalLateBySession((prev) => {
              const current = prev[activeSessionId] ?? [];
              if (current.some((item) => item.ticketId === ticketId)) {
                return prev;
              }
              return {
                ...prev,
                [activeSessionId]: [
                  ...current,
                  {
                    ticketId,
                    queueNo,
                    arrivedAt: new Date().toISOString(),
                  },
                ],
              };
            });
            toast.success(
              `ย้ายคิว ${formatQueueNumber(queueNo)} ไปที่คิวคนมาเลทแล้ว`,
            );
          },
          onError: (error) => {
            const message =
              error instanceof ApiError
                ? error.message
                : "ไม่สามารถบันทึกการมาถึงของคิวนี้ได้";
            toast.error(message);
            void queryClient.invalidateQueries({
              queryKey: adminQaQueueQueryKey(activeSessionId),
            });
          },
          onSettled: () => {
            setArrivingTicketId(null);
          },
        },
      );
    },
    [activeSessionId, joinTicketMutation, queryClient],
  );

  const handleFinishLate = useCallback(
    (ticketId: string, queueNo: number) => {
      if (!activeSessionId) return;
      setFinishedLateBySession((prev) => {
        const current = prev[activeSessionId] ?? [];
        if (current.includes(ticketId)) {
          return prev;
        }
        const next = [...current, ticketId];
        writeFinishedLateIds(activeSessionId, next);
        return { ...prev, [activeSessionId]: next };
      });
      setModalState({ kind: "finish", queueNo });
    },
    [activeSessionId],
  );

  const handleDownloadCsv = useCallback(async () => {
    if (!activeSessionId || !activeSession) return;
    setIsExportingCsv(true);
    try {
      const response = await getQaSessionTickets(activeSessionId, {
        search: debouncedSearch || undefined,
        page: 1,
        pageSize: 1000,
      });
      downloadTicketsCsv(response.tickets, activeSession.name);
      toast.success(`ดาวน์โหลด CSV (${response.tickets.length} รายการ) สำเร็จ`);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "ไม่สามารถดาวน์โหลดไฟล์ CSV ได้";
      toast.error(message);
    } finally {
      setIsExportingCsv(false);
    }
  }, [activeSessionId, activeSession, debouncedSearch]);

  // Auth loading state
  if (isAuthLoading) {
    return (
      <AdminQaBackground>
        <div className="flex w-full max-w-[480px] flex-col items-center gap-4 rounded-[16px] border border-dreamy-sky/30 bg-twilight-indigo/25 p-10 text-center backdrop-blur-[2px]">
          <p className="text-[20px] font-bold text-white">กำลังตรวจสอบสิทธิ์ผู้ดูแลระบบ...</p>
        </div>
      </AdminQaBackground>
    );
  }

  // Unauthenticated state
  if (!currentUser) {
    return (
      <AdminQaBackground>
        <div className="flex w-full max-w-[480px] flex-col items-center gap-6 rounded-[16px] border border-dreamy-sky/30 bg-twilight-indigo/25 p-10 text-center backdrop-blur-[2px]">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-[36px] font-bold leading-[1.2] text-white">
              Q<span className="text-lotus-pink">&amp;</span>A Control
            </h1>
            <p className="text-[16px] font-light text-dreamy-sky">
              กรุณาเข้าสู่ระบบด้วยบัญชีผู้ดูแลระบบ (Admin) เพื่อจัดการคิว Q&amp;A
            </p>
          </div>
          <Link href="/auth?tab=login&redirect=%2Fadmin">
            <AdminQaPixelButton variant="pink-lg">
              เข้าสู่ระบบ (Login)
            </AdminQaPixelButton>
          </Link>
        </div>
      </AdminQaBackground>
    );
  }

  // Authenticated non-admin state
  if (!isAdmin) {
    return (
      <AdminQaBackground>
        <div className="flex w-full max-w-[480px] flex-col items-center gap-6 rounded-[16px] border border-dreamy-sky/30 bg-twilight-indigo/25 p-10 text-center backdrop-blur-[2px]">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-[36px] font-bold leading-[1.2] text-white">
              Admin Only
            </h1>
            <p className="text-[16px] font-light text-dreamy-sky">
              หน้านี้สำหรับผู้ดูแลระบบ (Admin) เท่านั้น บัญชีปัจจุบันไม่มีสิทธิ์เข้าถึง
            </p>
          </div>
          <Link href="/qa">
            <AdminQaPixelButton variant="blue-lg">
              กลับไปหน้า Q&amp;A
            </AdminQaPixelButton>
          </Link>
        </div>
      </AdminQaBackground>
    );
  }

  // Loading sessions or error
  if (isSessionsLoading) {
    return (
      <AdminQaBackground>
        <div className="flex w-full max-w-[480px] flex-col items-center gap-4 rounded-[16px] border border-dreamy-sky/30 bg-twilight-indigo/25 p-10 text-center backdrop-blur-[2px]">
          <p className="text-[20px] font-bold text-white">กำลังโหลดข้อมูลรอบ Q&amp;A...</p>
        </div>
      </AdminQaBackground>
    );
  }

  if (sessionsError || !activeSession) {
    return (
      <AdminQaBackground>
        <div className="flex w-full max-w-[520px] flex-col items-center gap-6 rounded-[16px] border border-dreamy-sky/30 bg-twilight-indigo/25 p-10 text-center backdrop-blur-[2px]">
          <div className="flex flex-col gap-2">
            <h1 className="font-display text-[36px] font-bold leading-[1.2] text-white">
              Q<span className="text-lotus-pink">&amp;</span>A Control
            </h1>
            <p className="text-[16px] font-light text-dreamy-sky">
              {sessionsError instanceof ApiError
                ? sessionsError.message
                : "ยังไม่มีรอบ Q&A Session ในระบบ กรุณาสร้างรอบ Q&A ก่อนใช้งาน"}
            </p>
          </div>
          <AdminQaPixelButton
            variant="pink-lg"
            onClick={() => void refetchSessions()}
          >
            โหลดข้อมูลใหม่
          </AdminQaPixelButton>
        </div>
      </AdminQaBackground>
    );
  }

  const logErrorMessage =
    ticketLogError instanceof ApiError
      ? ticketLogError.status === 404
        ? "ไม่พบ endpoint ประวัติคิว (กรุณาอัปเดต backend เป็นเวอร์ชันล่าสุด)"
        : ticketLogError.message
      : ticketLogError
        ? "ไม่สามารถโหลดประวัติคิวได้"
        : null;

  return (
    <AdminQaBackground>
      <div className="flex w-full flex-col items-center gap-5 sm:gap-8">
        {/* Page Title + View Controls (Figma 777:7090 / 758:6605) */}
        <header className="flex w-full flex-col gap-4 sm:gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-baseline justify-center gap-3 sm:justify-start sm:gap-4">
            <h1 className="font-display font-bold leading-[1.2] tracking-[1.8px] whitespace-nowrap text-white sm:tracking-[2.88px]">
              <span className="text-[44px] sm:text-[72px]">Q</span>
              <span className="text-[44px] text-lotus-pink sm:text-[72px]">
                &amp;
              </span>
              <span className="text-[44px] sm:text-[72px]">A </span>
              <span className="text-[30px] tracking-[0.6px] sm:text-[48px] sm:tracking-[0.96px]">
                Control
              </span>
            </h1>

            {sessions && sessions.length > 1 && (
              <select
                aria-label="เลือกรอบ Q&A Session"
                value={activeSession.id}
                onChange={(event) => {
                  setSelectedSessionId(event.target.value);
                  setLogPage(1);
                }}
                className="rounded-[8px] border border-dreamy-sky/40 bg-deep-ocean px-3 py-1.5 text-[14px] font-bold text-dreamy-sky outline-none focus-visible:outline-2 focus-visible:outline-lotus-pink"
              >
                {sessions.map((session) => (
                  <option key={session.id} value={session.id}>
                    {session.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="flex w-full flex-col items-center gap-4 sm:w-auto sm:flex-row sm:flex-wrap sm:gap-6 lg:gap-8">
            <AdminQaCategoryTabs
              activeTab={activeTab}
              logCount={logBadgeCount}
              onChange={setActiveTab}
            />
            <AdminQaToggleButton
              isOpen={queueIsOpen}
              disabled={toggleStatusMutation.isPending}
              onToggle={handleToggleQueueOpen}
            />
          </div>
        </header>

        {queueError && activeTab === "queue" ? (
          <div className="flex w-full flex-col items-center gap-4 rounded-[16px] border border-lotus-pink/40 bg-twilight-indigo/25 p-8 text-center">
            <p className="text-[18px] font-bold text-blush-dawn">
              {queueError instanceof ApiError
                ? queueError.message
                : "ไม่สามารถโหลดสถานะคิวได้"}
            </p>
            <AdminQaPixelButton
              variant="pink-lg"
              onClick={() =>
                void queryClient.invalidateQueries({
                  queryKey: adminQaQueueQueryKey(activeSessionId),
                })
              }
            >
              ลองใหม่อีกครั้ง
            </AdminQaPixelButton>
          </div>
        ) : activeTab === "queue" ? (
          isQueueLoading && !queueView ? (
            <div className="flex w-full items-center justify-center rounded-[16px] border border-dreamy-sky/30 bg-twilight-indigo/20 p-16">
              <p className="text-[18px] font-light text-dreamy-sky">
                กำลังโหลดสถานะคิวแบบเรียลไทม์...
              </p>
            </div>
          ) : (
            <AdminQaQueueView
              currentQueueNo={
                isCurrentStillUnexpired
                  ? (currentCalled?.queue_no ?? null)
                  : null
              }
              currentRemainingSeconds={
                isCurrentStillUnexpired ? currentRemainingSeconds : 0
              }
              graceTotalSeconds={graceTotalSeconds}
              waitingCount={queueView?.waiting_count ?? 0}
              nextQueueNos={queueView?.next_queue_nos ?? []}
              skippedTickets={skippedTickets}
              lateTickets={lateTickets}
              isJoinPending={
                joinTicketMutation.isPending && arrivingTicketId === null
              }
              isSkipPending={callNextMutation.isPending}
              arrivingTicketId={arrivingTicketId}
              onJoinCurrent={handleJoinCurrent}
              onSkipOrCallNext={handleSkipOrCallNext}
              onMarkSkippedArrived={handleMarkSkippedArrived}
              onFinishLate={handleFinishLate}
            />
          )
        ) : (
          <AdminQaLogView
            tickets={ticketLogData?.tickets ?? []}
            totalFiltered={ticketLogData?.pagination.total ?? 0}
            sessionTotal={ticketLogData?.session_total ?? 0}
            page={ticketLogData?.pagination.page ?? logPage}
            totalPages={ticketLogData?.pagination.totalPages ?? 0}
            search={searchInput}
            isLoading={isLogLoading}
            isExporting={isExportingCsv}
            errorMessage={logErrorMessage}
            onSearchChange={setSearchInput}
            onPageChange={setLogPage}
            onDownloadCsv={() => void handleDownloadCsv()}
          />
        )}
      </div>

      <AdminQaResultModal
        kind={modalState.kind}
        queueNo={modalState.queueNo}
        onClose={() => setModalState({ kind: null, queueNo: null })}
      />
    </AdminQaBackground>
  );
}

/**
 * Entry point supporting both live Admin Q&A API mode and `?preview=true` Figma preview mode.
 */
export function AdminQaControlPageWithParams() {
  const searchParams = useSearchParams();
  const { data: currentUser } = useCurrentUser();
  const isAdmin = currentUser?.role === "admin";
  const isPreview =
    process.env.NODE_ENV !== "production" &&
    isAdmin &&
    searchParams.get("preview") === "true";
  const tabParam = searchParams.get("tab");
  const modalParam = searchParams.get("modal");

  const initialTab: AdminQaTab = tabParam === "log" ? "log" : "queue";
  const initialModal: AdminQaModalKind | null =
    modalParam === "joined" ||
    modalParam === "skipped" ||
    modalParam === "finish"
      ? modalParam
      : null;

  if (isPreview) {
    return (
      <AdminQaPreviewPage
        initialTab={initialTab}
        initialModal={initialModal}
      />
    );
  }

  return <LiveAdminQaControlPage initialTab={initialTab} />;
}

export function AdminQaControlFallback() {
  return (
    <AdminQaBackground>
      <div className="flex w-full max-w-[480px] flex-col items-center gap-4 rounded-[16px] border border-dreamy-sky/30 bg-twilight-indigo/25 p-10 text-center backdrop-blur-[2px]">
        <p className="text-[20px] font-bold text-white">กำลังโหลด Q&amp;A Control...</p>
      </div>
    </AdminQaBackground>
  );
}
