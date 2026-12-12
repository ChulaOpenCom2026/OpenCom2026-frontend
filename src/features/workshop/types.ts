/**
 * Workshop types mirroring the backend response shapes
 * (OpenCom2026-backend/src/schema/workshop-schema.ts).
 */

/** GET /api/workshops, GET /api/workshops/:workshopId */
export interface Workshop {
  id: string;
  name: string;
  description: string | null;
  location: string | null;
}

/** GET /api/workshops/:workshopId/sessions */
export interface WorkshopSession {
  id: string;
  workshop_id: string;
  start_at: string;
  end_at: string;
  registration_open_at: string;
  registration_close_at: string;
  capacity: number;
  is_cancelled: boolean;
  /**
   * Optional/nullable until the backend's public session response exposes
   * `registered_count` (currently only admin metrics return it).
   */
  registered_count?: number | null;
}

/** POST /api/workshops/registrations/:registrationId/cancel & registration response */
export interface WorkshopRegistrationSummary {
  id: string;
  session_id: string;
  status: "registered" | "cancelled";
  registered_at: string;
  joined_at: string | null;
  cancelled_at: string | null;
}

/** GET /api/workshops/registrations/me item (endpoint returns MyWorkshopTicket[] sorted by session.start_at asc) */
export interface MyWorkshopTicket {
  registration_id: string;
  status: "registered" | "cancelled";
  registered_at: string;
  joined_at: string | null;
  can_cancel: boolean;
  workshop: Pick<Workshop, "id" | "name" | "location">;
  session: Pick<WorkshopSession, "id" | "start_at" | "end_at" | "is_cancelled">;
}

/** POST /api/workshops/sessions/:sessionId/check-in */
export interface WorkshopAttendance {
  id: string;
  session_id: string;
  user_id: string;
  registered_at: string;
  joined_at: string;
}

/** Workshop Card variants (Figma > Workshop Card > Status + schedule overlap) */
export type WorkshopCardStatus =
  | "open"
  | "not-open-yet"
  | "full"
  | "closed"
  | "registered"
  | "overlap";
