export type QaQueueState =
  | "not_joined"
  | "waiting"
  | "called"
  | "skipped"
  | "expired"
  | "checked_in";

export interface QaQueueData {
  state: QaQueueState;
  currentQueueNo: number | null;
  waitingCount: number | null;
  userQueueNo: number | null;
  queuesAhead?: number | null;
  /** Remaining check-in window in seconds (default 180s = 3 minutes) */
  remainingSeconds: number;
  /** Total check-in window in seconds from session.call_grace_seconds */
  totalSeconds?: number;
  canCancel?: boolean;
  venueName: string;
  venueImageSrc: string;
}

export const QA_CHECKIN_WINDOW_SECONDS = 180;

export function formatQueueNumber(queueNo: number): string {
  return String(Math.max(0, queueNo)).padStart(3, "0");
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function isQaQueueState(value: string | null): value is QaQueueState {
  return (
    value === "not_joined" ||
    value === "waiting" ||
    value === "called" ||
    value === "skipped" ||
    value === "expired" ||
    value === "checked_in"
  );
}
