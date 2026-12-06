export type WorkshopStatus =
  | "Open"
  | "Not Open Yet"
  | "Full"
  | "Closed"
  | "Registered";

export type WorkshopTimeSlot =
  | "10:00-10:45"
  | "11:00-11:45"
  | "13:00-13:45"
  | "14:00-14:45";

export const WORKSHOP_TIME_SLOTS: readonly WorkshopTimeSlot[] = [
  "10:00-10:45",
  "11:00-11:45",
  "13:00-13:45",
  "14:00-14:45",
] as const;

export const DEFAULT_WORKSHOP_TIME_SLOT: WorkshopTimeSlot = "11:00-11:45";

export interface WorkshopSessionItem {
  id: string;
  name: string;
  description: string;
  room: string;
  timeSlot: WorkshopTimeSlot;
  registeredCount: number;
  capacity: number;
  status: WorkshopStatus;
  /** Optional custom status caption (e.g. "รับสมัคร 11:00" or "เลยเวลาลงทะเบียน"). */
  seatCaption?: string;
  /** Registration open time shown when status is "Not Open Yet". */
  registrationOpenTime?: string;
  imageSrc: string;
}

export function getWorkshopSeatCaption(session: WorkshopSessionItem): string {
  if (session.seatCaption) {
    return session.seatCaption;
  }

  switch (session.status) {
    case "Open": {
      const remaining = Math.max(0, session.capacity - session.registeredCount);
      return `เหลือ ${remaining} ที่นั่ง`;
    }
    case "Not Open Yet":
      return `รับสมัคร ${session.registrationOpenTime ?? session.timeSlot.split("-")[0]}`;
    case "Full":
      return "ไม่มีที่ว่าง";
    case "Closed":
      return "เลยเวลาลงทะเบียน";
    case "Registered": {
      const remaining = Math.max(0, session.capacity - session.registeredCount);
      return remaining > 0 ? `เหลือ ${remaining} ที่นั่ง` : "ไม่มีที่ว่าง";
    }
  }
}

export function isWorkshopTimeSlot(
  value: string | null
): value is WorkshopTimeSlot {
  return (
    value === "10:00-10:45" ||
    value === "11:00-11:45" ||
    value === "13:00-13:45" ||
    value === "14:00-14:45"
  );
}
