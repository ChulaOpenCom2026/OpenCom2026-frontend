import type { MyWorkshopTicket, WorkshopCardStatus, WorkshopSession } from "./types";

const TIME_FORMAT = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "Asia/Bangkok",
});

/** "2026-12-12T11:00:00+07:00" -> "11:00" (event time zone, so SSR and client agree) */
export function formatTime(iso: string): string {
  return TIME_FORMAT.format(new Date(iso));
}

/** "11:00-11:45" */
export function formatTimeRange(startAt: string, endAt: string): string {
  return `${formatTime(startAt)}-${formatTime(endAt)}`;
}

export function getSessionStatus(
  session: WorkshopSession,
  myTicket: MyWorkshopTicket | null,
  now: number
): WorkshopCardStatus {
  if (myTicket?.status === "registered" && myTicket.session.id === session.id) {
    return "registered";
  }
  if (session.is_cancelled || now >= Date.parse(session.registration_close_at)) {
    return "closed";
  }
  if (now < Date.parse(session.registration_open_at)) {
    return "not-open-yet";
  }
  if (typeof session.registered_count === "number" && session.registered_count >= session.capacity) {
    return "full";
  }
  return "open";
}
