"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  cancelQaTicket,
  getMyQaTicket,
  getQaSessions,
  joinQaSession,
  subscribeMyQaTicketStream,
  type MyQaTicketResponse,
} from "../api/qa.api";

export const QA_SESSIONS_QUERY_KEY = ["qa", "sessions"] as const;
export const QA_MY_TICKET_QUERY_KEY = ["qa", "my-ticket"] as const;

export function useQaSessions() {
  return useQuery({
    queryKey: QA_SESSIONS_QUERY_KEY,
    queryFn: getQaSessions,
    staleTime: 30_000,
    refetchInterval: false,
  });
}

export function useMyQaTicket(enabled: boolean) {
  return useQuery({
    queryKey: QA_MY_TICKET_QUERY_KEY,
    queryFn: getMyQaTicket,
    enabled,
    retry: false,
    staleTime: 5_000,
  });
}

/**
 * Subscribes to `GET /api/qa/tickets/me/stream` (SSE) while authenticated.
 * Pushes every `qa_ticket_snapshot` directly into the React Query cache and
 * tracks the server-vs-client clock offset for accurate Option A countdowns.
 */
export function useMyQaTicketStream(enabled: boolean) {
  const queryClient = useQueryClient();
  const [clockOffsetMs, setClockOffsetMs] = useState(0);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const unsubscribe = subscribeMyQaTicketStream({
      onSnapshot: (snapshot: MyQaTicketResponse) => {
        queryClient.setQueryData<MyQaTicketResponse | null>(
          QA_MY_TICKET_QUERY_KEY,
          snapshot,
        );

        const serverTimeMs = Date.parse(snapshot.server_now);
        if (!Number.isNaN(serverTimeMs)) {
          setClockOffsetMs(serverTimeMs - Date.now());
        }
      },
    });

    return unsubscribe;
  }, [enabled, queryClient]);

  return { clockOffsetMs };
}

/**
 * Computes live remaining seconds until `callExpiresAt` using server-adjusted time.
 * Only runs a 1-second interval while `active` is true and `callExpiresAt` is present.
 */
export function useQaCountdown(
  callExpiresAt: string | null,
  active: boolean,
  clockOffsetMs: number,
  onExpire?: () => void,
): number {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!active || !callExpiresAt) {
      return;
    }

    const expiresAtMs = Date.parse(callExpiresAt);
    if (Number.isNaN(expiresAtMs)) {
      return;
    }

    let expiredNotified = false;
    const timerId = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);
      if (!expiredNotified && current + clockOffsetMs >= expiresAtMs) {
        expiredNotified = true;
        onExpire?.();
      }
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [active, callExpiresAt, clockOffsetMs, onExpire]);

  if (!callExpiresAt) {
    return 0;
  }

  const expiresAtMs = Date.parse(callExpiresAt);
  if (Number.isNaN(expiresAtMs)) {
    return 0;
  }

  const remainingMs = expiresAtMs - (nowMs + clockOffsetMs);
  return Math.max(0, Math.ceil(remainingMs / 1000));
}

export function useJoinQaSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (sessionId: string) => joinQaSession(sessionId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QA_MY_TICKET_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: QA_SESSIONS_QUERY_KEY });
    },
  });
}

export function useCancelQaTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (ticketId: string) => cancelQaTicket(ticketId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QA_MY_TICKET_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: QA_SESSIONS_QUERY_KEY });
    },
  });
}
