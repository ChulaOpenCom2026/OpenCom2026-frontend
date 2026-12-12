import { api, type ApiSuccessResponse } from "@/lib/api";

export interface PaginationMeta {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AdminUserMetrics {
  total_registered_users: number;
}

export interface AdminQaMetrics {
  total_joined: number;
  total_active_in_queue: number;
  total_skipped: number;
  total_tickets: number;
  pagination: PaginationMeta;
}

export interface AdminWorkshopSessionMetric {
  id: string;
  start_at: string;
  end_at: string;
  capacity: number;
  is_cancelled: boolean;
  registered_count: number;
  joined_count: number;
}

export interface AdminWorkshopMetric {
  id: string;
  name: string;
  location: string | null;
  total_registered: number;
  total_joined: number;
  sessions: AdminWorkshopSessionMetric[];
}

export interface AdminWorkshopMetricsResponse {
  total_registered: number;
  total_joined: number;
  workshops: AdminWorkshopMetric[];
  pagination: PaginationMeta;
}

export interface AdminRegistrantUser {
  id: string;
  username: string;
  title: string;
  first_name: string;
  last_name: string;
  nickname: string;
  phone: string;
  email: string;
  school: string;
  education_level: string;
  region: string;
}

export interface AdminWorkshopRegistrant {
  registration_id: string;
  registered_at: string;
  joined_at: string | null;
  user: AdminRegistrantUser;
}

export interface AdminWorkshopSessionRegistrantsResponse {
  workshop: {
    id: string;
    name: string;
    location: string | null;
  };
  session: AdminWorkshopSessionMetric;
  registrants: AdminWorkshopRegistrant[];
  pagination: PaginationMeta;
}

/** GET /api/monitor/users */
export async function getAdminUserMetrics(): Promise<AdminUserMetrics> {
  const { data } = await api.get<ApiSuccessResponse<AdminUserMetrics>>("/monitor/users");
  return data.data;
}

/** GET /api/monitor/qa */
export async function getAdminQaMetrics(): Promise<AdminQaMetrics> {
  const { data } = await api.get<ApiSuccessResponse<AdminQaMetrics>>("/monitor/qa", {
    params: { page: 1, pageSize: 1 },
  });
  return data.data;
}

/** GET /api/monitor/workshops */
export async function getAdminWorkshopMetrics(): Promise<AdminWorkshopMetricsResponse> {
  const { data } = await api.get<ApiSuccessResponse<AdminWorkshopMetricsResponse>>(
    "/monitor/workshops",
    {
      params: { page: 1, pageSize: 50 },
    },
  );
  return data.data;
}

export type AdminWorkshopCancelReason = "สละสิทธิ์" | "สแกนผิดห้อง";

export interface AdminCancelWorkshopRegistrationResponse {
  id: string;
  session_id: string;
  status: "registered" | "cancelled";
  registered_at: string;
  joined_at: string | null;
  cancelled_at: string | null;
}

/** GET /api/monitor/workshops/sessions/:sessionId/registrants */
export async function getAdminWorkshopSessionRegistrants(
  sessionId: string,
): Promise<AdminWorkshopSessionRegistrantsResponse> {
  const { data } = await api.get<ApiSuccessResponse<AdminWorkshopSessionRegistrantsResponse>>(
    `/monitor/workshops/sessions/${sessionId}/registrants`,
    {
      params: { page: 1, pageSize: 100 },
    },
  );
  return data.data;
}

export interface AdminWorkshopAttendanceResponse {
  id: string;
  session_id: string;
  user_id: string;
  registered_at: string;
  joined_at: string | null;
}

export interface WorkshopSessionCheckinQrToken {
  session_id: string;
  qr_token: string;
  checkin_url: string;
  expires_at: string;
}

/** POST /api/workshops/sessions/:sessionId/check-in-qr-token */
export async function getAdminWorkshopCheckinQrToken(
  sessionId: string,
): Promise<WorkshopSessionCheckinQrToken> {
  const { data } = await api.post<ApiSuccessResponse<WorkshopSessionCheckinQrToken>>(
    `/workshops/sessions/${encodeURIComponent(sessionId)}/check-in-qr-token`,
  );
  return data.data;
}

/** POST /api/workshops/admin/registrations/:registrationId/cancel */
export async function adminCancelWorkshopRegistration(
  registrationId: string,
  reason: AdminWorkshopCancelReason,
): Promise<AdminCancelWorkshopRegistrationResponse> {
  const { data } = await api.post<ApiSuccessResponse<AdminCancelWorkshopRegistrationResponse>>(
    `/workshops/admin/registrations/${registrationId}/cancel`,
    { reason },
  );
  return data.data;
}

/** PATCH /api/workshops/registrations/:registrationId/attendance */
export async function updateAdminWorkshopAttendance(
  registrationId: string,
  joined: boolean,
): Promise<AdminWorkshopAttendanceResponse> {
  const { data } = await api.patch<ApiSuccessResponse<AdminWorkshopAttendanceResponse>>(
    `/workshops/registrations/${registrationId}/attendance`,
    { joined },
  );
  return data.data;
}
