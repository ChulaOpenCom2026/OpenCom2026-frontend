"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import {
  callNextQaTicket,
  getQaSessionQueue,
  getQaSessionTickets,
  joinQaTicket,
  subscribeQaSessionQueueStream,
  updateQaSessionStatus,
  type AdminQaQueueView,
  type GetQaSessionTicketsParams,
  type PublicQaSession,
} from "@/features/qa/api/qa.api";
import { QA_SESSIONS_QUERY_KEY } from "@/features/qa/hooks/use-qa";

export function adminQaQueueQueryKey(sessionId: string | null) {
  return ["admin", "qa", "queue", sessionId] as const;
}

export function adminQaTicketsBaseKey(sessionId: string | null) {
  return ["admin", "qa", "tickets", sessionId] as const;
}

export function adminQaTicketsQueryKey(
  sessionId: string | null,
  params?: GetQaSessionTicketsParams,
) {
  return [
    "admin",
    "qa",
    "tickets",
    sessionId,
    params?.search ?? "",
    params?.status ?? "",
    params?.page ?? 1,
    params?.pageSize ?? 50,
  ] as const;
}

export function useAdminQaQueue(sessionId: string | null, enabled: boolean) {
  return useQuery({
    queryKey: adminQaQueueQueryKey(sessionId),
    queryFn: () => getQaSessionQueue(sessionId!),
    enabled: enabled && Boolean(sessionId),
    retry: false,
    staleTime: 5_000,
  });
}

/**
 * Subscribes to `GET /api/qa/sessions/:sessionId/queue/stream` (SSE) while on the
 * Admin Q&A Control page. Keeps React Query's queue snapshot fresh in real time,
 * tracks server clock offset for accurate timers, and invalidates ticket logs when
 * `state_version` advances.
 */
export function useAdminQaQueueStream(sessionId: string | null, enabled: boolean) {
  const queryClient = useQueryClient();
  const [clockOffsetMs, setClockOffsetMs] = useState(0);
  const [isStreamConnected, setIsStreamConnected] = useState(false);
  const lastStateVersionRef = useRef<number | null>(null);

  useEffect(() => {
    if (!enabled || !sessionId) {
      return;
    }

    lastStateVersionRef.current = null;

    const unsubscribe = subscribeQaSessionQueueStream(sessionId, {
      onSnapshot: (snapshot: AdminQaQueueView) => {
        setIsStreamConnected(true);
        queryClient.setQueryData<AdminQaQueueView>(
          adminQaQueueQueryKey(sessionId),
          snapshot,
        );

        const serverTimeMs = Date.parse(snapshot.server_now);
        if (!Number.isNaN(serverTimeMs)) {
          setClockOffsetMs(serverTimeMs - Date.now());
        }

        if (
          lastStateVersionRef.current !== null &&
          lastStateVersionRef.current !== snapshot.session.state_version
        ) {
          void queryClient.invalidateQueries({
            queryKey: adminQaTicketsBaseKey(sessionId),
          });
          void queryClient.invalidateQueries({
            queryKey: QA_SESSIONS_QUERY_KEY,
          });
        }
        lastStateVersionRef.current = snapshot.session.state_version;
      },
      onError: () => {
        setIsStreamConnected(false);
      },
    });

    return () => {
      setIsStreamConnected(false);
      unsubscribe();
    };
  }, [sessionId, enabled, queryClient]);

  return { clockOffsetMs, isStreamConnected };
}

export function useAdminQaTicketLog(
  sessionId: string | null,
  params: GetQaSessionTicketsParams,
  enabled: boolean,
) {
  return useQuery({
    queryKey: adminQaTicketsQueryKey(sessionId, params),
    queryFn: () => getQaSessionTickets(sessionId!, params),
    enabled: enabled && Boolean(sessionId),
    placeholderData: keepPreviousData,
    retry: false,
    staleTime: 5_000,
  });
}

export function useToggleQaSessionStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sessionId,
      queueIsOpen,
    }: {
      sessionId: string;
      queueIsOpen: boolean;
    }) => updateQaSessionStatus(sessionId, queueIsOpen),
    onSuccess: (updatedSession, variables) => {
      queryClient.setQueryData<PublicQaSession[]>(
        QA_SESSIONS_QUERY_KEY,
        (prev) =>
          prev?.map((session) =>
            session.id === updatedSession.id
              ? { ...session, queue_is_open: updatedSession.queue_is_open }
              : session,
          ),
      );
      queryClient.setQueryData<AdminQaQueueView>(
        adminQaQueueQueryKey(variables.sessionId),
        (prev) =>
          prev
            ? {
                ...prev,
                session: {
                  ...prev.session,
                  queue_is_open: updatedSession.queue_is_open,
                },
              }
            : prev,
      );
      void queryClient.invalidateQueries({ queryKey: QA_SESSIONS_QUERY_KEY });
    },
  });
}

export function useCallNextQaTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sessionId,
      expectedCurrentTicketId,
      callNext = true,
    }: {
      sessionId: string;
      expectedCurrentTicketId?: string | null;
      callNext?: boolean;
    }) => callNextQaTicket(sessionId, expectedCurrentTicketId, callNext),
    onSuccess: (updatedView, variables) => {
      queryClient.setQueryData<AdminQaQueueView>(
        adminQaQueueQueryKey(variables.sessionId),
        updatedView,
      );
      void queryClient.invalidateQueries({
        queryKey: adminQaTicketsBaseKey(variables.sessionId),
      });
      void queryClient.invalidateQueries({ queryKey: QA_SESSIONS_QUERY_KEY });
    },
  });
}

export function useJoinQaTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      ticketId,
      autoCallNext = true,
    }: {
      sessionId: string;
      ticketId: string;
      autoCallNext?: boolean;
    }) => joinQaTicket(ticketId, autoCallNext),
    onSuccess: (updatedView, variables) => {
      queryClient.setQueryData<AdminQaQueueView>(
        adminQaQueueQueryKey(variables.sessionId),
        updatedView,
      );
      void queryClient.invalidateQueries({
        queryKey: adminQaTicketsBaseKey(variables.sessionId),
      });
      void queryClient.invalidateQueries({ queryKey: QA_SESSIONS_QUERY_KEY });
    },
  });
}
