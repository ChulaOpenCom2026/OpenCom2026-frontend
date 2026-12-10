import { api, ApiError, type ApiSuccessResponse } from "@/lib/api";
import type {
  MyWorkshopTicket,
  Workshop,
  WorkshopRegistrationSummary,
  WorkshopSession,
} from "../types";

export interface WorkshopCatalogData {
  workshops: Workshop[];
  sessions: WorkshopSession[];
}

/** GET /api/workshops — public list of all workshops ordered by name */
export async function getAllWorkshops(): Promise<Workshop[]> {
  const { data } = await api.get<ApiSuccessResponse<Workshop[]>>("/workshops");
  return data.data;
}

/** GET /api/workshops/:workshopId/sessions — public list of sessions for a workshop */
export async function getWorkshopSessions(workshopId: string): Promise<WorkshopSession[]> {
  const { data } = await api.get<ApiSuccessResponse<WorkshopSession[]>>(
    `/workshops/${workshopId}/sessions`,
  );
  return data.data;
}

export interface WorkshopWithSessions extends Workshop {
  sessions: WorkshopSession[];
}

/** Fetches all workshops and their sessions in a single request (GET /api/workshops/catalog) */
export async function getWorkshopCatalog(): Promise<WorkshopCatalogData> {
  const { data } = await api.get<ApiSuccessResponse<WorkshopWithSessions[]>>("/workshops/catalog");
  const workshops: Workshop[] = [];
  const sessions: WorkshopSession[] = [];

  for (const { sessions: workshopSessions, ...workshop } of data.data) {
    workshops.push(workshop);
    sessions.push(...workshopSessions);
  }

  return { workshops, sessions };
}

/** GET /api/workshops/registrations/me — current user's active workshop ticket (null when unauthenticated or none) */
export async function getMyWorkshopRegistration(): Promise<MyWorkshopTicket | null> {
  try {
    const { data } = await api.get<ApiSuccessResponse<MyWorkshopTicket | null>>(
      "/workshops/registrations/me",
    );
    return data.data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

/** POST /api/workshops/sessions/:sessionId/registrations — register signed-in user via QR token */
export async function registerWorkshopSession(
  sessionId: string,
  qrToken: string,
): Promise<WorkshopRegistrationSummary> {
  const { data } = await api.post<ApiSuccessResponse<WorkshopRegistrationSummary>>(
    `/workshops/sessions/${sessionId}/registrations`,
    { qr_token: qrToken },
  );
  return data.data;
}

/** POST /api/workshops/registrations/:registrationId/cancel — soft-cancel caller's own registration */
export async function cancelWorkshopRegistration(
  registrationId: string,
): Promise<WorkshopRegistrationSummary> {
  const { data } = await api.post<ApiSuccessResponse<WorkshopRegistrationSummary>>(
    `/workshops/registrations/${registrationId}/cancel`,
  );
  return data.data;
}
