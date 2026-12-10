import type {
  LostFoundStatus,
  LostFoundTab,
  LostFoundUploadContentType,
  PublicLostFoundItem,
} from "./types";

export const LOST_FOUND_TABS: readonly LostFoundStatus[] = ["Lost", "Found", "Done"] as const;

export const UI_STATUS_TO_API_TAB: Record<LostFoundStatus, LostFoundTab> = {
  Lost: "lost",
  Found: "found",
  Done: "completed",
};

const STATUS_TIME_PREFIX: Record<LostFoundStatus, string> = {
  Lost: "หายเมื่อ",
  Found: "เจอเมื่อ",
  Done: "รับคืนเมื่อ",
};

const BANGKOK_TIME_FORMATTER = new Intl.DateTimeFormat("th-TH", {
  timeZone: "Asia/Bangkok",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** Resolves the UI tab/status bucket (Lost / Found / Done) from a backend item. */
export function resolveLostFoundUiStatus(
  item: Pick<PublicLostFoundItem, "type" | "status">,
): LostFoundStatus {
  if (item.status === "completed") {
    return "Done";
  }
  return item.type === "lost" ? "Lost" : "Found";
}

/** Formats an ISO date-time string as `HH:mm` in Asia/Bangkok time. */
export function formatLostFoundBangkokTime(isoDateTime: string | null | undefined): string {
  if (!isoDateTime) {
    return "--:--";
  }
  const parsed = new Date(isoDateTime);
  if (Number.isNaN(parsed.getTime())) {
    return "--:--";
  }
  return BANGKOK_TIME_FORMATTER.format(parsed);
}

/** Builds the Thai time display string (e.g. "หายเมื่อ 10:30 น."). */
export function getLostFoundTimeLabel(
  item: Pick<PublicLostFoundItem, "type" | "status" | "occurred_at" | "completed_at">,
): string {
  const uiStatus = resolveLostFoundUiStatus(item);
  const targetTimestamp =
    uiStatus === "Done" ? (item.completed_at ?? item.occurred_at) : item.occurred_at;
  const formattedTime = formatLostFoundBangkokTime(targetTimestamp);
  return `${STATUS_TIME_PREFIX[uiStatus]} ${formattedTime} น.`;
}

/** Returns the Thai status badge label shown on the Detail page (Figma 691:14244 / 697:14418). */
export function getLostFoundDetailBadgeLabel(
  item: Pick<PublicLostFoundItem, "type" | "status">,
): string {
  if (item.status === "completed") {
    return "เจอเจ้าของแล้ว";
  }
  return item.type === "lost" ? "กำลังตามหา" : "รอเจ้าของมารับ";
}

const BANGKOK_DATE_PARTS_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Bangkok",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const BANGKOK_24H_PARTS_FORMATTER = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Bangkok",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

/** Extracts `HH:mm` in Asia/Bangkok timezone for `<input type="time">`. */
export function isoToBangkokTimeInput(isoDateTime: string | null | undefined): string {
  const date = isoDateTime ? new Date(isoDateTime) : new Date();
  if (Number.isNaN(date.getTime())) {
    return getCurrentBangkokTimeInput();
  }
  const formatted = BANGKOK_24H_PARTS_FORMATTER.format(date);
  return formatted.startsWith("24:") ? `00:${formatted.slice(3)}` : formatted;
}

/** Returns current Bangkok wall-clock time as `HH:mm`. */
export function getCurrentBangkokTimeInput(): string {
  const formatted = BANGKOK_24H_PARTS_FORMATTER.format(new Date());
  return formatted.startsWith("24:") ? `00:${formatted.slice(3)}` : formatted;
}

/**
 * Converts a `HH:mm` input string into an ISO-8601 date-time string in `+07:00`,
 * preserving the Bangkok calendar date from `baseIsoDate` (or today when omitted).
 */
export function bangkokTimeInputToIso(timeValue: string, baseIsoDate?: string): string {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(timeValue.trim());
  const hh = match ? match[1] : "09";
  const mm = match ? match[2] : "00";

  const baseDate = baseIsoDate ? new Date(baseIsoDate) : new Date();
  const safeBase = Number.isNaN(baseDate.getTime()) ? new Date() : baseDate;
  const datePart = BANGKOK_DATE_PARTS_FORMATTER.format(safeBase);
  return `${datePart}T${hh}:${mm}:00+07:00`;
}

/** Formats `HH:mm` or ISO timestamp to `HH:mm น.` in Asia/Bangkok time. */
export function formatBangkokTimeWithUnit(isoDateTime: string | null | undefined): string {
  return `${formatLostFoundBangkokTime(isoDateTime)} น.`;
}

const ALLOWED_UPLOAD_TYPES = new Set<LostFoundUploadContentType>([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

/** Validates/normalizes an image file MIME type into a backend-supported content type. */
export function resolveUploadContentType(file: File): LostFoundUploadContentType | null {
  const normalized = file.type.toLowerCase();
  if (normalized === "image/jpg") {
    return "image/jpeg";
  }
  if (ALLOWED_UPLOAD_TYPES.has(normalized as LostFoundUploadContentType)) {
    return normalized as LostFoundUploadContentType;
  }
  return null;
}
