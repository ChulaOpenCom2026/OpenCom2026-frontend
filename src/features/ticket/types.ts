import type { MyWorkshopTicket } from "@/features/workshop/types";

export type { MyWorkshopTicket };

/** POST /api/workshops/registrations/:registrationId/cancel response */
export interface WorkshopRegistrationSummary {
  id: string;
  session_id: string;
  status: "registered" | "cancelled";
  registered_at: string;
  joined_at: string | null;
  cancelled_at: string | null;
}

/** Backend user-facing Q&A display status (OpenCom2026-backend/src/types/qa.ts) */
export type QaDisplayStatus = "waiting" | "called" | "skipped" | "joined" | "cancelled";

/** UI presentation state for the Q&A ticket card on My Ticket */
export type TicketQaViewState =
  | "not_joined"
  | "waiting"
  | "called"
  | "skipped"
  | "expired"
  | "checked_in";

/** Public Q&A session summary (GET /api/qa/sessions) */
export interface QaSessionSummary {
  id: string;
  name: string;
  location: string | null;
  start_at: string;
  end_at: string;
  queue_is_open: boolean;
  call_grace_seconds: number;
}

/** Signed-in user's live Q&A queue ticket (GET /api/qa/tickets/me) */
export interface MyQaTicket {
  ticket_id: string;
  queue_no: number;
  display_status: QaDisplayStatus;
  in_grace_zone: boolean;
  can_cancel: boolean;
  queues_ahead: number | null;
  created_at: string;
  called_at: string | null;
  call_expires_at: string | null;
  skipped_at: string | null;
  joined_at: string | null;
  cancelled_at: string | null;
  session: {
    id: string;
    name: string;
    location: string | null;
    start_at: string;
    end_at: string;
    queue_is_open: boolean;
    current_queue_no: number | null;
    waiting_count: number;
  };
}

/** GET /api/qa/tickets/me & SSE qa_ticket_snapshot payload */
export interface MyQaTicketResponse {
  server_now: string;
  qa_ticket: MyQaTicket | null;
}

/** Snapshot paired with client receipt timestamp for drift-free countdown calculation */
export interface TimestampedMyQaTicketResponse extends MyQaTicketResponse {
  received_at_ms: number;
}

/** POST /api/qa/sessions/:sessionId/tickets & POST /api/qa/tickets/:ticketId/cancel */
export interface QaTicketSummary {
  id: string;
  session_id: string;
  queue_no: number;
  status: "waiting" | "called" | "grace" | "joined" | "skipped" | "cancelled";
  display_status: QaDisplayStatus;
  in_grace_zone: boolean;
  can_cancel: boolean;
  created_at: string;
  called_at: string | null;
  call_expires_at: string | null;
  joined_at: string | null;
  skipped_at: string | null;
  cancelled_at: string | null;
}

/** Normalized data consumed by TicketQueueStatus */
export interface TicketQaDisplayData {
  state: TicketQaViewState;
  ticketId: string | null;
  sessionId: string | null;
  userQueueNo: number | null;
  queuesAhead: number;
  currentQueueNo: number | null;
  /** null when backend did not supply session queue stats (e.g. user has no active ticket) */
  waitingCount: number | null;
  canCancel: boolean;
  canRejoin: boolean;
  /** Remaining check-in window in seconds (for called / skipped) */
  remainingSeconds: number;
  /** Total grace window duration in seconds for accurate ring progress */
  totalGraceSeconds: number;
  venueName: string;
  venueImageSrc: string;
}

export const DEFAULT_QA_VENUE_NAME = "ตึก 100 ปี ห้อง 402";
export const DEFAULT_QA_VENUE_IMAGE = "/images/ticket/qa-venue-402.png";
export const DEFAULT_QA_GRACE_SECONDS = 180;

export function isTicketQaViewState(value: string | null): value is TicketQaViewState {
  return (
    value === "not_joined" ||
    value === "waiting" ||
    value === "called" ||
    value === "skipped" ||
    value === "expired" ||
    value === "checked_in"
  );
}

export function formatTicketQueueNumber(queueNo: number | null): string {
  if (queueNo === null || Number.isNaN(queueNo)) {
    return "-";
  }
  return String(Math.max(0, queueNo)).padStart(3, "0");
}

function computeTotalGraceSeconds(
  calledAt: string | null,
  callExpiresAt: string | null,
  fallbackSeconds?: number | null,
): number {
  if (calledAt && callExpiresAt) {
    const calledMs = Date.parse(calledAt);
    const expiresMs = Date.parse(callExpiresAt);
    if (!Number.isNaN(calledMs) && !Number.isNaN(expiresMs) && expiresMs > calledMs) {
      return Math.max(1, Math.round((expiresMs - calledMs) / 1000));
    }
  }
  return fallbackSeconds && fallbackSeconds > 0 ? fallbackSeconds : DEFAULT_QA_GRACE_SECONDS;
}

function computeRemainingSeconds(
  callExpiresAt: string | null,
  serverNowIso: string,
  receivedAtMs: number | null,
  clientNowMs: number | null,
): number {
  if (!callExpiresAt) return 0;
  const expiresMs = Date.parse(callExpiresAt);
  const serverNowMs = Date.parse(serverNowIso);
  if (Number.isNaN(expiresMs) || Number.isNaN(serverNowMs)) return 0;

  const elapsedMs =
    receivedAtMs !== null && clientNowMs !== null
      ? Math.max(0, clientNowMs - receivedAtMs)
      : 0;
  const effectiveServerNowMs = serverNowMs + elapsedMs;
  return Math.max(0, Math.ceil((expiresMs - effectiveServerNowMs) / 1000));
}

export function mapMyQaTicketToDisplayData(
  response: TimestampedMyQaTicketResponse | null | undefined,
  options?: {
    fallbackSession?: QaSessionSummary | null;
    clientNowMs?: number | null;
  },
): TicketQaDisplayData {
  const fallbackSession = options?.fallbackSession ?? null;
  const clientNowMs = options?.clientNowMs ?? null;
  const ticket = response?.qa_ticket ?? null;

  if (!ticket || ticket.display_status === "cancelled") {
    return {
      state: "not_joined",
      ticketId: null,
      sessionId: ticket?.session.id ?? fallbackSession?.id ?? null,
      userQueueNo: null,
      queuesAhead: 0,
      currentQueueNo: ticket?.session.current_queue_no ?? null,
      waitingCount: ticket ? ticket.session.waiting_count : null,
      canCancel: false,
      canRejoin: Boolean(ticket?.session.queue_is_open ?? fallbackSession?.queue_is_open),
      remainingSeconds: 0,
      totalGraceSeconds: fallbackSession?.call_grace_seconds ?? DEFAULT_QA_GRACE_SECONDS,
      venueName: ticket?.session.location || fallbackSession?.location || DEFAULT_QA_VENUE_NAME,
      venueImageSrc: DEFAULT_QA_VENUE_IMAGE,
    };
  }

  const serverNowIso = response?.server_now ?? "";
  const receivedAtMs = response?.received_at_ms ?? null;
  const remainingSeconds = computeRemainingSeconds(
    ticket.call_expires_at,
    serverNowIso,
    receivedAtMs,
    clientNowMs,
  );
  const totalGraceSeconds = computeTotalGraceSeconds(
    ticket.called_at,
    ticket.call_expires_at,
    fallbackSession?.call_grace_seconds,
  );

  let state: TicketQaViewState;
  switch (ticket.display_status) {
    case "waiting":
      state = "waiting";
      break;
    case "called":
      if (ticket.call_expires_at && remainingSeconds <= 0) {
        state = "expired";
      } else {
        state = ticket.in_grace_zone ? "skipped" : "called";
      }
      break;
    case "skipped":
      state = "expired";
      break;
    case "joined":
      state = "checked_in";
      break;
    default:
      state = "not_joined";
  }

  const queuesAhead =
    ticket.queues_ahead ??
    (ticket.session.current_queue_no !== null
      ? Math.max(0, ticket.queue_no - ticket.session.current_queue_no)
      : 0);

  return {
    state,
    ticketId: ticket.ticket_id,
    sessionId: ticket.session.id,
    userQueueNo: ticket.queue_no,
    queuesAhead,
    currentQueueNo: ticket.session.current_queue_no,
    waitingCount: ticket.session.waiting_count,
    canCancel: ticket.can_cancel,
    canRejoin: ticket.session.queue_is_open,
    remainingSeconds,
    totalGraceSeconds,
    venueName: ticket.session.location || DEFAULT_QA_VENUE_NAME,
    venueImageSrc: DEFAULT_QA_VENUE_IMAGE,
  };
}

export function getPresetQaDisplayData(state: TicketQaViewState): TicketQaDisplayData {
  switch (state) {
    case "waiting":
      return {
        state: "waiting",
        ticketId: "demo-qa-ticket-069",
        sessionId: "demo-qa-session-1",
        userQueueNo: 69,
        queuesAhead: 2,
        currentQueueNo: 67,
        waitingCount: 18,
        canCancel: true,
        canRejoin: false,
        remainingSeconds: DEFAULT_QA_GRACE_SECONDS,
        totalGraceSeconds: DEFAULT_QA_GRACE_SECONDS,
        venueName: DEFAULT_QA_VENUE_NAME,
        venueImageSrc: DEFAULT_QA_VENUE_IMAGE,
      };
    case "called":
      return {
        state: "called",
        ticketId: "demo-qa-ticket-069",
        sessionId: "demo-qa-session-1",
        userQueueNo: 69,
        queuesAhead: 0,
        currentQueueNo: 69,
        waitingCount: 16,
        canCancel: false,
        canRejoin: false,
        remainingSeconds: 162, // 02:42
        totalGraceSeconds: DEFAULT_QA_GRACE_SECONDS,
        venueName: DEFAULT_QA_VENUE_NAME,
        venueImageSrc: DEFAULT_QA_VENUE_IMAGE,
      };
    case "skipped":
      return {
        state: "skipped",
        ticketId: "demo-qa-ticket-069",
        sessionId: "demo-qa-session-1",
        userQueueNo: 69,
        queuesAhead: 0,
        currentQueueNo: 70,
        waitingCount: 15,
        canCancel: false,
        canRejoin: false,
        remainingSeconds: 72, // 01:12
        totalGraceSeconds: DEFAULT_QA_GRACE_SECONDS,
        venueName: DEFAULT_QA_VENUE_NAME,
        venueImageSrc: DEFAULT_QA_VENUE_IMAGE,
      };
    case "expired":
      return {
        state: "expired",
        ticketId: "demo-qa-ticket-069",
        sessionId: "demo-qa-session-1",
        userQueueNo: 69,
        queuesAhead: 0,
        currentQueueNo: 70,
        waitingCount: 15,
        canCancel: false,
        canRejoin: true,
        remainingSeconds: 0,
        totalGraceSeconds: DEFAULT_QA_GRACE_SECONDS,
        venueName: DEFAULT_QA_VENUE_NAME,
        venueImageSrc: DEFAULT_QA_VENUE_IMAGE,
      };
    case "checked_in":
      return {
        state: "checked_in",
        ticketId: "demo-qa-ticket-069",
        sessionId: "demo-qa-session-1",
        userQueueNo: 69,
        queuesAhead: 0,
        currentQueueNo: 70,
        waitingCount: 15,
        canCancel: false,
        canRejoin: false,
        remainingSeconds: 0,
        totalGraceSeconds: DEFAULT_QA_GRACE_SECONDS,
        venueName: DEFAULT_QA_VENUE_NAME,
        venueImageSrc: DEFAULT_QA_VENUE_IMAGE,
      };
    case "not_joined":
    default:
      return {
        state: "not_joined",
        ticketId: null,
        sessionId: "demo-qa-session-1",
        userQueueNo: null,
        queuesAhead: 0,
        currentQueueNo: 67,
        waitingCount: 18,
        canCancel: false,
        canRejoin: true,
        remainingSeconds: 0,
        totalGraceSeconds: DEFAULT_QA_GRACE_SECONDS,
        venueName: DEFAULT_QA_VENUE_NAME,
        venueImageSrc: DEFAULT_QA_VENUE_IMAGE,
      };
  }
}
