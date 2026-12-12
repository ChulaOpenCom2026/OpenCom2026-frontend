export type StageAccent = "pink" | "sky" | "lavender";

export interface StageSession {
  id: string;
  sessionNumber: string;
  timeRange: string;
  dateTimeStart: string;
  dateTimeEnd: string;
  title: string;
  description: string;
  accent: StageAccent;
}

export const STAGE_VENUE = "ห้อง 201A ชั้น 2 ตึก 100 ปี จุฬาฯ";

/** Show the pre-stage reminder popup 10 minutes before each stage session starts. */
export const STAGE_REMINDER_LEAD_MS = 10 * 60 * 1000;

export const STAGE_SESSIONS: readonly StageSession[] = [
  {
    id: "stage-cp-cedt",
    sessionNumber: "SESSION 01",
    timeRange: "10:00–11:30",
    dateTimeStart: "2026-12-12T10:00:00+07:00",
    dateTimeEnd: "2026-12-12T11:30:00+07:00",
    title: "รู้จักหลักสูตร CP & CEDT",
    description:
      "เรียนอะไร ต่างกันยังไง จบแล้วไปทำอะไร ถามได้ทุกข้อสงสัยใน Q&A กับ ผศ.ดร.ณรงค์เดช กีรติพรานนท์ และ รศ.ดร.เกริก ภิรมย์โสภา อาจารย์ผู้มีส่วนร่วมในการออกแบบหลักสูตร CP และ CEDT",
    accent: "pink",
  },
  {
    id: "stage-worth-it",
    sessionNumber: "SESSION 02",
    timeRange: "13:00–14:30",
    dateTimeStart: "2026-12-12T13:00:00+07:00",
    dateTimeEnd: "2026-12-12T14:30:00+07:00",
    title: "Is Computer Engineering Still Worth It?",
    description:
      "รู้ได้ยังไงว่าใช่ ทำงานสายนี้แล้วมีความสุขไหม และยุค AI ยังคุ้มไหมที่จะเรียนวิศวะคอม คุยตรงๆ กับพี่อ้อ (CP39, Senior Data Engineer @ LMWN) และพี่โยโย่ (CP40, Paxa Labs)",
    accent: "sky",
  },
  {
    id: "stage-how-to-com",
    sessionNumber: "SESSION 03",
    timeRange: "15:00–16:30",
    dateTimeStart: "2026-12-12T15:00:00+07:00",
    dateTimeEnd: "2026-12-12T16:30:00+07:00",
    title: "How to เป็นเด็กคอม",
    description:
      "รุ่นพี่เล่าชีวิตจริง ทริคสอบเข้า เข้ารอบไหน เรียนยังไงให้รอด พร้อม Q&A และแจกของรางวัล",
    accent: "lavender",
  },
];

export type StageNotificationPhase = "upcoming" | "live";

export interface ActiveStageNotification {
  /** Unique key per session and phase, e.g. "stage-worth-it:upcoming" or "stage-worth-it:live". */
  key: string;
  phase: StageNotificationPhase;
  session: StageSession;
  /** Milliseconds until the stage session begins (0 when already live). */
  msUntilStart: number;
  /** Milliseconds remaining until the stage session ends. */
  msUntilEnd: number;
}

/**
 * Resolves the active stage notification for `nowMs`:
 * - `"live"` while `start <= now < end`
 * - `"upcoming"` during the 10-minute window `start - 10m <= now < start`
 * Returns `null` outside those windows.
 */
export function getActiveStageNotification(nowMs: number): ActiveStageNotification | null {
  for (const session of STAGE_SESSIONS) {
    const startMs = Date.parse(session.dateTimeStart);
    const endMs = Date.parse(session.dateTimeEnd);
    if (Number.isNaN(startMs) || Number.isNaN(endMs)) continue;

    if (nowMs >= startMs && nowMs < endMs) {
      return {
        key: `${session.id}:live`,
        phase: "live",
        session,
        msUntilStart: 0,
        msUntilEnd: endMs - nowMs,
      };
    }
  }

  for (const session of STAGE_SESSIONS) {
    const startMs = Date.parse(session.dateTimeStart);
    const endMs = Date.parse(session.dateTimeEnd);
    if (Number.isNaN(startMs) || Number.isNaN(endMs)) continue;

    const reminderStartMs = startMs - STAGE_REMINDER_LEAD_MS;
    if (nowMs >= reminderStartMs && nowMs < startMs) {
      return {
        key: `${session.id}:upcoming`,
        phase: "upcoming",
        session,
        msUntilStart: startMs - nowMs,
        msUntilEnd: endMs - nowMs,
      };
    }
  }

  return null;
}

/** Formats milliseconds into MM:SS countdown string (e.g. "09:42"). */
export function formatStageCountdown(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

/** Returns whole minutes remaining (rounded up, minimum 1) for Thai countdown copy. */
export function getStageMinutesRemaining(ms: number): number {
  return Math.max(1, Math.ceil(ms / 60_000));
}
