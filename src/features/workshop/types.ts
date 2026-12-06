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
   * NOT in the backend's public session response yet (only admin metrics have it).
   * Figma shows "29/30" seats, so the backend needs to expose this.
   */
  registered_count: number;
}

/** GET /api/workshops/registrations/me (null when the user has no active registration) */
export interface MyWorkshopTicket {
  registration_id: string;
  status: "registered" | "cancelled";
  registered_at: string;
  joined_at: string | null;
  can_cancel: boolean;
  workshop: Pick<Workshop, "id" | "name" | "location">;
  session: Pick<WorkshopSession, "id" | "start_at" | "end_at" | "is_cancelled">;
}

/** Workshop Card variants (Figma > Workshop Card > Status) */
export type WorkshopCardStatus = "open" | "not-open-yet" | "full" | "closed" | "registered";
