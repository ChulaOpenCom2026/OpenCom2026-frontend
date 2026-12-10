import { API_BASE_URL, ApiError, api, type ApiSuccessResponse } from "@/lib/api";
import {
  myQaTicketResponseSchema,
  myWorkshopTicketSchema,
  qaSessionSummarySchema,
  qaTicketSummarySchema,
  workshopRegistrationSummarySchema,
} from "../schemas/ticket.schema";
import type {
  MyWorkshopTicket,
  QaSessionSummary,
  QaTicketSummary,
  TimestampedMyQaTicketResponse,
  WorkshopRegistrationSummary,
} from "../types";

export const MY_QA_TICKET_STREAM_URL = `${API_BASE_URL}/qa/tickets/me/stream`;

/** Parses and validates a raw SSE `qa_ticket_snapshot` JSON payload */
export function parseQaTicketSnapshotEvent(
  rawData: string,
): TimestampedMyQaTicketResponse | null {
  try {
    const parsedJson: unknown = JSON.parse(rawData);
    const result = myQaTicketResponseSchema.safeParse(parsedJson);
    if (!result.success) return null;
    return {
      ...result.data,
      received_at_ms: Date.now(),
    };
  } catch {
    return null;
  }
}

/** GET /api/workshops/registrations/me — returns active workshop ticket or null */
export async function getMyWorkshopTicket(): Promise<MyWorkshopTicket | null> {
  try {
    const { data } = await api.get<ApiSuccessResponse<MyWorkshopTicket | null>>(
      "/workshops/registrations/me",
    );
    if (data.data === null) {
      return null;
    }
    return myWorkshopTicketSchema.parse(data.data);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

/** POST /api/workshops/registrations/:registrationId/cancel */
export async function cancelMyWorkshopTicket(
  registrationId: string,
): Promise<WorkshopRegistrationSummary> {
  const { data } = await api.post<ApiSuccessResponse<WorkshopRegistrationSummary>>(
    `/workshops/registrations/${encodeURIComponent(registrationId)}/cancel`,
  );
  return workshopRegistrationSummarySchema.parse(data.data);
}

/** GET /api/qa/tickets/me — returns signed-in user's live Q&A ticket snapshot */
export async function getMyQaTicket(): Promise<TimestampedMyQaTicketResponse | null> {
  try {
    const { data } = await api.get<ApiSuccessResponse<unknown>>("/qa/tickets/me");
    const validated = myQaTicketResponseSchema.parse(data.data);
    return {
      ...validated,
      received_at_ms: Date.now(),
    };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

/** GET /api/qa/sessions — returns public Q&A sessions ordered by start time */
export async function getQaSessions(): Promise<QaSessionSummary[]> {
  const { data } = await api.get<ApiSuccessResponse<unknown>>("/qa/sessions");
  return qaSessionSummarySchema.array().parse(data.data);
}

/** POST /api/qa/tickets/:ticketId/cancel — cancels caller's own waiting Q&A ticket */
export async function cancelMyQaTicket(ticketId: string): Promise<QaTicketSummary> {
  const { data } = await api.post<ApiSuccessResponse<unknown>>(
    `/qa/tickets/${encodeURIComponent(ticketId)}/cancel`,
  );
  return qaTicketSummarySchema.parse(data.data);
}

/** POST /api/qa/sessions/:sessionId/tickets — joins a Q&A session queue */
export async function joinQaSessionQueue(sessionId: string): Promise<QaTicketSummary> {
  const { data } = await api.post<ApiSuccessResponse<unknown>>(
    `/qa/sessions/${encodeURIComponent(sessionId)}/tickets`,
  );
  return qaTicketSummarySchema.parse(data.data);
}
