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

/** Fetches all workshops and their sessions in parallel */
export async function getWorkshopCatalog(): Promise<WorkshopCatalogData> {
  const workshops = await getAllWorkshops();
  if (workshops.length === 0) {
    return { workshops: [], sessions: [] };
  }

  const sessionGroups = await Promise.all(
    workshops.map((workshop) => getWorkshopSessions(workshop.id)),
  );

  return {
    workshops,
    sessions: sessionGroups.flat(),
  };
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

/**
 * POST /api/workshops/sessions/:sessionId/registrations — register signed-in user for a session.
 * Pending backend implementation (documented in backend/docs/api-contract.md).
 */
export async function registerWorkshopSession(
  sessionId: string,
): Promise<WorkshopRegistrationSummary> {
  const { data } = await api.post<ApiSuccessResponse<WorkshopRegistrationSummary>>(
    `/workshops/sessions/${sessionId}/registrations`,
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
