import {
  API_BASE_URL,
  api,
  ApiError,
  type ApiSuccessResponse,
} from "@/lib/api";

export type QaTicketStatus =
  | "waiting"
  | "called"
  | "grace"
  | "joined"
  | "skipped"
  | "cancelled";

export type QaDisplayStatus =
  | "waiting"
  | "called"
  | "skipped"
  | "joined"
  | "cancelled";

export interface QaSessionSummary {
  id: string;
  name: string;
  location: string | null;
  start_at: string;
  end_at: string;
  queue_is_open: boolean;
  call_grace_seconds: number;
}

export interface PublicQaSession extends QaSessionSummary {
  current_queue_no: number | null;
  waiting_count: number;
}

export interface QaTicketSummary {
  id: string;
  session_id: string;
  queue_no: number;
  status: QaTicketStatus;
  display_status: QaDisplayStatus;
  in_grace_zone: boolean;
  can_cancel: boolean;
  created_at: string;
  called_at: string | null;
  call_expires_at: string | null;
  joined_at: string | null;
  skipped_at: string | null;
  cancelled_at: string | null;
}

export interface MyQaTicketSession {
  id: string;
  name: string;
  location: string | null;
  start_at: string;
  end_at: string;
  queue_is_open: boolean;
  current_queue_no: number | null;
  waiting_count: number;
}

export interface MyQaTicket {
  ticket_id: string;
  queue_no: number;
  display_status: QaDisplayStatus;
  in_grace_zone: boolean;
  can_cancel: boolean;
  queues_ahead: number | null;
  created_at: string;
  called_at: string | null;
  call_expires_at: string | null;
  skipped_at: string | null;
  joined_at: string | null;
  cancelled_at: string | null;
  session: MyQaTicketSession;
}

export interface MyQaTicketResponse {
  server_now: string;
  qa_ticket: MyQaTicket | null;
}

export interface AdminQaQueueTicket {
  ticket_id: string;
  queue_no: number;
  called_at: string;
  call_expires_at: string;
  grace_at?: string | null;
}

export interface AdminQaQueueView {
  server_now: string;
  session: QaSessionSummary & {
    state_version: number;
  };
  current_called: {
    ticket_id: string;
    queue_no: number;
    called_at: string;
    call_expires_at: string;
  } | null;
  holding_tickets: Array<{
    ticket_id: string;
    queue_no: number;
    called_at: string;
    call_expires_at: string;
    grace_at: string | null;
  }>;
  waiting_count: number;
  next_queue_nos: number[];
}

export interface CreateQaSessionInput {
  name: string;
  location?: string | null;
  start_at: string;
  end_at: string;
  queue_is_open?: boolean;
  call_grace_seconds?: number;
}

export interface AdminQaTicketLogItem {
  id: string;
  session_id: string;
  user_id: string;
  queue_no: number;
  status: QaTicketStatus;
  display_status: QaDisplayStatus;
  in_grace_zone: boolean;
  created_at: string;
  called_at: string | null;
  call_expires_at: string | null;
  grace_at: string | null;
  joined_at: string | null;
  skipped_at: string | null;
  cancelled_at: string | null;
  updated_at: string;
}

export interface AdminQaTicketLogPagination {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AdminQaTicketLogResponse {
  session_id: string;
  session_total: number;
  tickets: AdminQaTicketLogItem[];
  pagination: AdminQaTicketLogPagination;
}

export interface GetQaSessionTicketsParams {
  search?: string;
  status?: QaTicketStatus;
  page?: number;
  pageSize?: number;
}

/** GET /api/qa/sessions — public list of all Q&A sessions with live queue stats */
export async function getQaSessions(): Promise<PublicQaSession[]> {
  const { data } = await api.get<ApiSuccessResponse<PublicQaSession[]>>("/qa/sessions");
  return data.data;
}

/** Subscribe to GET /api/qa/sessions/:sessionId/stream (public SSE event: public_session_snapshot) */
export function subscribePublicQaSessionStream(
  sessionId: string,
  options: {
    onSnapshot: (snapshot: PublicQaSession) => void;
    onError?: (event: Event) => void;
  },
): () => void {
  const source = new EventSource(`${API_BASE_URL}/qa/sessions/${sessionId}/stream`);

  const handleSnapshot = (event: MessageEvent<string>) => {
    try {
      const parsed = JSON.parse(event.data) as PublicQaSession;
      options.onSnapshot(parsed);
    } catch {
      // Ignore malformed SSE frames
    }
  };

  source.addEventListener("public_session_snapshot", handleSnapshot as EventListener);

  if (options.onError) {
    source.onerror = options.onError;
  }

  return () => {
    source.removeEventListener("public_session_snapshot", handleSnapshot as EventListener);
    source.close();
  };
}

/** POST /api/qa/sessions/:sessionId/tickets — join the Q&A queue */
export async function joinQaSession(sessionId: string): Promise<QaTicketSummary> {
  const { data } = await api.post<ApiSuccessResponse<QaTicketSummary>>(
    `/qa/sessions/${sessionId}/tickets`,
  );
  return data.data;
}

/** GET /api/qa/tickets/me — current user's active or latest Q&A ticket (null if unauthenticated) */
export async function getMyQaTicket(): Promise<MyQaTicketResponse | null> {
  try {
    const { data } = await api.get<ApiSuccessResponse<MyQaTicketResponse>>("/qa/tickets/me");
    return data.data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

/** POST /api/qa/tickets/:ticketId/cancel — cancel a waiting Q&A ticket */
export async function cancelQaTicket(ticketId: string): Promise<QaTicketSummary> {
  const { data } = await api.post<ApiSuccessResponse<QaTicketSummary>>(
    `/qa/tickets/${ticketId}/cancel`,
  );
  return data.data;
}

/** Subscribe to GET /api/qa/tickets/me/stream (SSE event: qa_ticket_snapshot) */
export function subscribeMyQaTicketStream(options: {
  onSnapshot: (snapshot: MyQaTicketResponse) => void;
  onError?: (event: Event) => void;
}): () => void {
  const source = new EventSource(`${API_BASE_URL}/qa/tickets/me/stream`, {
    withCredentials: true,
  });

  const handleSnapshot = (event: MessageEvent<string>) => {
    try {
      const parsed = JSON.parse(event.data) as MyQaTicketResponse;
      options.onSnapshot(parsed);
    } catch {
      // Ignore malformed SSE frames
    }
  };

  source.addEventListener("qa_ticket_snapshot", handleSnapshot as EventListener);

  if (options.onError) {
    source.onerror = options.onError;
  }

  return () => {
    source.removeEventListener("qa_ticket_snapshot", handleSnapshot as EventListener);
    source.close();
  };
}

/** POST /api/qa/sessions — admin create Q&A session */
export async function createQaSession(input: CreateQaSessionInput): Promise<QaSessionSummary> {
  const { data } = await api.post<ApiSuccessResponse<QaSessionSummary>>("/qa/sessions", input);
  return data.data;
}

/** PATCH /api/qa/sessions/:sessionId/status — admin open/close Q&A queue */
export async function updateQaSessionStatus(
  sessionId: string,
  queueIsOpen: boolean,
): Promise<QaSessionSummary> {
  const { data } = await api.patch<ApiSuccessResponse<QaSessionSummary>>(
    `/qa/sessions/${sessionId}/status`,
    { queue_is_open: queueIsOpen },
  );
  return data.data;
}

/** GET /api/qa/sessions/:sessionId/queue — admin queue snapshot */
export async function getQaSessionQueue(sessionId: string): Promise<AdminQaQueueView> {
  const { data } = await api.get<ApiSuccessResponse<AdminQaQueueView>>(
    `/qa/sessions/${sessionId}/queue`,
  );
  return data.data;
}

/** GET /api/qa/sessions/:sessionId/tickets — admin ticket history log */
export async function getQaSessionTickets(
  sessionId: string,
  params?: GetQaSessionTicketsParams,
): Promise<AdminQaTicketLogResponse> {
  const { data } = await api.get<ApiSuccessResponse<AdminQaTicketLogResponse>>(
    `/qa/sessions/${sessionId}/tickets`,
    {
      params: {
        ...(params?.search ? { search: params.search } : {}),
        ...(params?.status ? { status: params.status } : {}),
        ...(params?.page ? { page: params.page } : {}),
        ...(params?.pageSize ? { pageSize: params.pageSize } : {}),
      },
    },
  );
  return data.data;
}

/** POST /api/qa/sessions/:sessionId/call-next — admin skip current or call next waiting ticket */
export async function callNextQaTicket(
  sessionId: string,
  expectedCurrentTicketId?: string | null,
  callNext = true,
): Promise<AdminQaQueueView> {
  const payload: {
    expected_current_ticket_id?: string | null;
    call_next?: boolean;
  } = {};
  if (expectedCurrentTicketId !== undefined) {
    payload.expected_current_ticket_id = expectedCurrentTicketId;
  }
  if (!callNext) {
    payload.call_next = false;
  }
  const { data } = await api.post<ApiSuccessResponse<AdminQaQueueView>>(
    `/qa/sessions/${sessionId}/call-next`,
    payload,
  );
  return data.data;
}

/** POST /api/qa/tickets/:ticketId/join — admin check-in a called/grace ticket */
export async function joinQaTicket(
  ticketId: string,
  autoCallNext = true,
): Promise<AdminQaQueueView> {
  const { data } = await api.post<ApiSuccessResponse<AdminQaQueueView>>(
    `/qa/tickets/${ticketId}/join`,
    { auto_call_next: autoCallNext },
  );
  return data.data;
}

/** Subscribe to GET /api/qa/sessions/:sessionId/queue/stream (SSE event: queue_snapshot) */
export function subscribeQaSessionQueueStream(
  sessionId: string,
  options: {
    onSnapshot: (snapshot: AdminQaQueueView) => void;
    onError?: (event: Event) => void;
  },
): () => void {
  const source = new EventSource(`${API_BASE_URL}/qa/sessions/${sessionId}/queue/stream`, {
    withCredentials: true,
  });

  const handleSnapshot = (event: MessageEvent<string>) => {
    try {
      const parsed = JSON.parse(event.data) as AdminQaQueueView;
      options.onSnapshot(parsed);
    } catch {
      // Ignore malformed SSE frames
    }
  };

  source.addEventListener("queue_snapshot", handleSnapshot as EventListener);

  if (options.onError) {
    source.onerror = options.onError;
  }

  return () => {
    source.removeEventListener("queue_snapshot", handleSnapshot as EventListener);
    source.close();
  };
}
