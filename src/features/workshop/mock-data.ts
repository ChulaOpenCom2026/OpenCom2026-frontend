import type { MyWorkshopTicket, Workshop, WorkshopSession } from "./types";

/**
 * Mock data shaped like the backend responses, used until the workshop API is wired up.
 * Content follows Figma > Wireframe > [F-02] Workshop Registration.
 */

/**
 * Fixed clock for the mock so every card state in Figma is visible
 * (event day, during the 10:00 slot's wrap-up). Replace with the real time once the API is wired.
 */
export const MOCK_NOW = "2026-12-12T10:50:00+07:00";

export const MOCK_WORKSHOPS: readonly Workshop[] = [
  {
    id: "7d1c2a4e-1b0f-4c55-9d1a-5a3f0c2e5011",
    name: "Cyber Security · ไขคดีจับคนร้าย",
    description: "เป็นนักสืบ ถอดรหัสจดหมายขู่ หาข้อมูลรั่วจากโปรไฟล์โซเชียล",
    location: "ห้อง 501",
  },
  {
    id: "2b8f6c1d-3e4a-4f7b-8c2d-6e9a1b0c5022",
    name: "Digital Logic · ปรุงสัตว์เวทมนตร์",
    description: "ต่อสวิตช์ตามสูตร เรียนตรรกะ AND/OR พื้นฐานวงจรคอม",
    location: "ห้อง 502",
  },
  {
    id: "9e3a5b7c-4d2f-4a1e-b6c8-1f0d2e3a5033",
    name: "Web Development · เว็บตามสั่ง",
    description: "เปรียบเว็บไซต์เป็นร้านขนม แบ่งบทหน้าร้าน/ครัว/สมุดสต็อก เห็นว่าเว็บทำงานยังไง",
    location: "ห้อง 503",
  },
  {
    id: "4f6d8e0a-5c3b-4e2d-a7f9-2a1b3c4d5044",
    name: "Mario Hack · แฮกเกมจากตัวเลข",
    description: "แก้เลขในหน่วยความจำเพื่อแฮกเกม เรียนว่าเกมเก็บข้อมูลยังไง",
    location: "ห้อง 504",
  },
];

const EVENT_DATE = "2026-12-12";
const SLOT_STARTS = ["10:00", "11:00", "13:00", "14:00"] as const;
const SESSION_CAPACITY = 30;

/** Seats already taken, per workshop (row) and time slot (column) */
const REGISTERED_COUNTS: readonly (readonly number[])[] = [
  [30, 29, 12, 4],
  [27, 30, 18, 9],
  [24, 19, 10, 6],
  [21, 0, 7, 2],
];

/** Sessions whose registration opens late (workshop index, slot index) -> open time */
const LATE_OPENINGS: Readonly<Record<string, string>> = {
  "3:1": "11:00",
};

function at(time: string): string {
  return `${EVENT_DATE}T${time}:00+07:00`;
}

function addMinutes(time: string, minutes: number): string {
  const [hours, mins] = time.split(":").map(Number);
  const total = hours * 60 + mins + minutes;
  return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

export const MOCK_SESSIONS: readonly WorkshopSession[] = MOCK_WORKSHOPS.flatMap((workshop, w) =>
  SLOT_STARTS.map((start, s) => ({
    id: `${workshop.id.slice(0, 8)}-session-${s + 1}`,
    workshop_id: workshop.id,
    start_at: at(start),
    end_at: at(addMinutes(start, 45)),
    registration_open_at: at(LATE_OPENINGS[`${w}:${s}`] ?? addMinutes(start, -30)),
    registration_close_at: at(start),
    capacity: SESSION_CAPACITY,
    is_cancelled: false,
    registered_count: REGISTERED_COUNTS[w][s],
  }))
);

const cyberSecurity = MOCK_WORKSHOPS[0];
const cyberSecurityAt13 = MOCK_SESSIONS.find(
  (session) => session.workshop_id === cyberSecurity.id && session.start_at === at("13:00")
)!;

const webDevelopment = MOCK_WORKSHOPS[2];
const webDevelopmentAt11 = MOCK_SESSIONS.find(
  (session) => session.workshop_id === webDevelopment.id && session.start_at === at("11:00")
)!;

export const MOCK_MY_TICKET: MyWorkshopTicket = {
  registration_id: "c0ffee00-1234-4abc-9def-000000000503",
  status: "registered",
  registered_at: at("10:31"),
  joined_at: null,
  can_cancel: true,
  workshop: {
    id: webDevelopment.id,
    name: webDevelopment.name,
    location: webDevelopment.location,
  },
  session: {
    id: webDevelopmentAt11.id,
    start_at: webDevelopmentAt11.start_at,
    end_at: webDevelopmentAt11.end_at,
    is_cancelled: webDevelopmentAt11.is_cancelled,
  },
};

export const MOCK_MY_TICKETS: readonly MyWorkshopTicket[] = [
  MOCK_MY_TICKET,
  {
    registration_id: "c0ffee00-1234-4abc-9def-000000000501",
    status: "registered",
    registered_at: at("10:35"),
    joined_at: null,
    can_cancel: true,
    workshop: {
      id: cyberSecurity.id,
      name: cyberSecurity.name,
      location: cyberSecurity.location,
    },
    session: {
      id: cyberSecurityAt13.id,
      start_at: cyberSecurityAt13.start_at,
      end_at: cyberSecurityAt13.end_at,
      is_cancelled: cyberSecurityAt13.is_cancelled,
    },
  },
];
