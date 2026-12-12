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

const DEFAULT_WORKSHOP_IMAGE = "/images/event-map/workshop.webp";

const WORKSHOP_IMAGE_MATCHERS: readonly {
  keywords: readonly string[];
  src: string;
}[] = [
  {
    keywords: ["cyber", "security", "ไขคดี", "จับคนร้าย"],
    src: "/images/workshop/cyber-security.jpg",
  },
  {
    keywords: ["digital", "logic", "ปรุงสัตว์", "วงจร"],
    src: "/images/workshop/digital-logic.jpg",
  },
  {
    keywords: ["web", "เว็บ"],
    src: "/images/workshop/web-development.jpg",
  },
  {
    keywords: ["mario", "hack", "แฮก", "แฮ็ก"],
    src: "/images/workshop/mario-hack.jpg",
  },
];

/** Resolves the cover artwork matching a workshop activity name, falling back to the Floor 5 photo. */
export function getWorkshopImageSrc(workshopName: string): string {
  const normalized = workshopName.toLowerCase();
  const match = WORKSHOP_IMAGE_MATCHERS.find(({ keywords }) =>
    keywords.some((keyword) => normalized.includes(keyword)),
  );
  return match?.src ?? DEFAULT_WORKSHOP_IMAGE;
}

/**
 * Returns true when two half-open intervals [startA, endA) and [startB, endB) intersect.
 * Back-to-back sessions (end === start) do not overlap.
 */
export function doTimeRangesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string,
): boolean {
  const aStart = Date.parse(startA);
  const aEnd = Date.parse(endA);
  const bStart = Date.parse(startB);
  const bEnd = Date.parse(endB);
  if (Number.isNaN(aStart) || Number.isNaN(aEnd) || Number.isNaN(bStart) || Number.isNaN(bEnd)) {
    return false;
  }
  return aStart < bEnd && bStart < aEnd;
}

/**
 * Returns true if `session` overlaps any other active, non-cancelled workshop ticket
 * held by the user. Cancelled registrations and cancelled sessions are ignored.
 */
export function hasOverlappingTicket(
  session: WorkshopSession,
  myTickets: readonly MyWorkshopTicket[],
): boolean {
  return myTickets.some(
    (ticket) =>
      ticket.status === "registered" &&
      !ticket.session.is_cancelled &&
      ticket.session.id !== session.id &&
      doTimeRangesOverlap(
        session.start_at,
        session.end_at,
        ticket.session.start_at,
        ticket.session.end_at,
      ),
  );
}

export function getSessionStatus(
  session: WorkshopSession,
  myTickets: readonly MyWorkshopTicket[],
  now: number,
): WorkshopCardStatus {
  if (
    myTickets.some((ticket) => ticket.status === "registered" && ticket.session.id === session.id)
  ) {
    return "registered";
  }
  if (session.is_cancelled || now >= Date.parse(session.registration_close_at)) {
    return "closed";
  }
  if (typeof session.registered_count === "number" && session.registered_count >= session.capacity) {
    return "full";
  }
  if (hasOverlappingTicket(session, myTickets)) {
    return "overlap";
  }
  if (now < Date.parse(session.registration_open_at)) {
    return "not-open-yet";
  }
  return "open";
}

function normalizeHostname(hostname: string): string {
  return hostname.toLowerCase().replace(/^www\./, "");
}

function isSameOrSubdomain(scannedHost: string, allowedHost: string): boolean {
  return scannedHost === allowedHost || scannedHost.endsWith(`.${allowedHost}`);
}

export type WorkshopQrTarget =
  | { type: "internal"; path: string }
  | { type: "external"; url: string };

/**
 * Checks whether a scanned QR string is an HTTP(S) URL belonging to our frontend
 * domain, one of its subdomains (e.g. `api.<domain>`), or an allowed origin such
 * as `NEXT_PUBLIC_API_URL`.
 *
 * Returns `{ type: "internal", path }` for frontend links on the current domain
 * and `{ type: "external", url }` for backend/subdomain links that need a full
 * browser redirect. Returns `null` if invalid or from an untrusted domain.
 */
export function resolveWorkshopQrTarget(
  rawValue: string,
  currentOrigin: string,
  allowedOrigins: readonly string[] = [],
): WorkshopQrTarget | null {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return null;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return null;
  }

  const scannedHost = normalizeHostname(parsed.hostname);

  try {
    const current = new URL(currentOrigin);
    const currentHost = normalizeHostname(current.hostname);

    // Same frontend origin (or `www.` variant on the same port) -> SPA navigation
    if (
      parsed.origin === current.origin ||
      (scannedHost === currentHost && parsed.port === current.port)
    ) {
      const path = `${parsed.pathname}${parsed.search}${parsed.hash}`;
      if (!path.startsWith("/") || path.startsWith("//")) {
        return null;
      }
      return { type: "internal", path };
    }

    // Subdomain of our frontend domain (e.g. `api.opencom...`) -> full browser redirect
    if (
      currentHost !== "localhost" &&
      !/^\d+(?:\.\d+){3}$/.test(currentHost) &&
      scannedHost.endsWith(`.${currentHost}`)
    ) {
      return { type: "external", url: parsed.toString() };
    }
  } catch {
    // Ignore malformed currentOrigin and fall through to allowedOrigins
  }

  const matchesAllowedOrigin = allowedOrigins.filter(Boolean).some((origin) => {
    try {
      const allowed = new URL(origin);
      if (parsed.origin === allowed.origin) {
        return true;
      }
      const allowedHost = normalizeHostname(allowed.hostname);
      return (
        isSameOrSubdomain(scannedHost, allowedHost) &&
        parsed.port === allowed.port
      );
    } catch {
      return false;
    }
  });

  if (matchesAllowedOrigin) {
    return { type: "external", url: parsed.toString() };
  }

  return null;
}
