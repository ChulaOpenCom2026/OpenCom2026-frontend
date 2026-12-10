import { api, type ApiSuccessResponse } from "@/lib/api";

export interface PaginationMeta {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AdminUserMetrics {
  total_users: number;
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
