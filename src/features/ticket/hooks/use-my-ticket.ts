"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  WORKSHOP_CATALOG_QUERY_KEY,
  WORKSHOP_MY_TICKET_QUERY_KEY,
} from "@/features/workshop/hooks/use-workshop";
import { ApiError } from "@/lib/api";
import {
  MY_QA_TICKET_STREAM_URL,
  cancelMyQaTicket,
  cancelMyWorkshopTicket,
  getMyQaTicket,
  getMyWorkshopTicket,
  getQaSessions,
  joinQaSessionQueue,
  parseQaTicketSnapshotEvent,
} from "../api/ticket.api";
import type { MyWorkshopTicket } from "../types";

export const MY_WORKSHOP_TICKET_QUERY_KEY = WORKSHOP_MY_TICKET_QUERY_KEY;
export const MY_QA_TICKET_QUERY_KEY = ["tickets", "qa", "me"] as const;
export const QA_SESSIONS_QUERY_KEY = ["qa", "sessions"] as const;

const QA_POLLING_FALLBACK_MS = 10_000;

export function useMyWorkshopTicket(enabled: boolean) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!enabled) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void queryClient.invalidateQueries({ queryKey: MY_WORKSHOP_TICKET_QUERY_KEY });
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [enabled, queryClient]);

  return useQuery({
    queryKey: MY_WORKSHOP_TICKET_QUERY_KEY,
    queryFn: getMyWorkshopTicket,
    enabled,
    retry: 1,
    staleTime: 30 * 1000,
    refetchOnWindowFocus: true,
  });
}

export function useMyQaTicket(enabled: boolean) {
  const queryClient = useQueryClient();
  const [isSseConnected, setIsSseConnected] = useState(false);

  const query = useQuery({
    queryKey: MY_QA_TICKET_QUERY_KEY,
    queryFn: getMyQaTicket,
    enabled,
    retry: 1,
    staleTime: 15 * 1000,
    refetchOnWindowFocus: true,
    // Fall back to 10s polling whenever SSE is disconnected or unavailable
    refetchInterval: enabled && !isSseConnected ? QA_POLLING_FALLBACK_MS : false,
  });

  // Subscribe to real-time SSE snapshot stream when authenticated
  useEffect(() => {
    if (!enabled || typeof EventSource === "undefined") {
      return;
    }

    let closed = false;
    const eventSource = new EventSource(MY_QA_TICKET_STREAM_URL, {
      withCredentials: true,
    });

    const handleOpen = () => {
      if (!closed) {
        setIsSseConnected(true);
      }
    };

    const handleError = () => {
      if (!closed) {
        setIsSseConnected(false);
      }
    };

    const handleSnapshot = (event: MessageEvent<string>) => {
      if (closed) return;
      const snapshot = parseQaTicketSnapshotEvent(event.data);
      if (snapshot) {
        setIsSseConnected(true);
        queryClient.setQueryData(MY_QA_TICKET_QUERY_KEY, snapshot);
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        void queryClient.invalidateQueries({ queryKey: MY_QA_TICKET_QUERY_KEY });
      }
    };

    eventSource.addEventListener("open", handleOpen);
    eventSource.addEventListener("error", handleError);
    eventSource.addEventListener("qa_ticket_snapshot", handleSnapshot as EventListener);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      closed = true;
      setIsSseConnected(false);
      eventSource.removeEventListener("open", handleOpen);
      eventSource.removeEventListener("error", handleError);
      eventSource.removeEventListener("qa_ticket_snapshot", handleSnapshot as EventListener);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      eventSource.close();
    };
  }, [enabled, queryClient]);

  return {
    ...query,
    isSseConnected,
  };
}

export function useQaSessions(enabled: boolean) {
  return useQuery({
    queryKey: QA_SESSIONS_QUERY_KEY,
    queryFn: getQaSessions,
    enabled,
    retry: 1,
    staleTime: 60 * 1000,
  });
}

export function useCancelWorkshopRegistration() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelMyWorkshopTicket,
    onSuccess: async (_data, registrationId) => {
      queryClient.setQueryData<MyWorkshopTicket[]>(MY_WORKSHOP_TICKET_QUERY_KEY, (prev) =>
        prev ? prev.filter((ticket) => ticket.registration_id !== registrationId) : [],
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: MY_WORKSHOP_TICKET_QUERY_KEY }),
        queryClient.invalidateQueries({ queryKey: WORKSHOP_CATALOG_QUERY_KEY }),
      ]);
    },
    onError: (error) => {
      if (error instanceof ApiError && (error.status === 404 || error.status === 409)) {
        void queryClient.invalidateQueries({ queryKey: MY_WORKSHOP_TICKET_QUERY_KEY });
      }
    },
  });
}

export function useCancelQaTicket() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelMyQaTicket,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: MY_QA_TICKET_QUERY_KEY });
    },
    onError: (error) => {
      if (error instanceof ApiError && (error.status === 404 || error.status === 409)) {
        void queryClient.invalidateQueries({ queryKey: MY_QA_TICKET_QUERY_KEY });
      }
    },
  });
}

export function useJoinQaQueue() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: joinQaSessionQueue,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: MY_QA_TICKET_QUERY_KEY });
    },
    onError: (error) => {
      if (error instanceof ApiError && (error.status === 404 || error.status === 409)) {
        void queryClient.invalidateQueries({ queryKey: MY_QA_TICKET_QUERY_KEY });
      }
    },
  });
}

/** Converts backend API errors into friendly Thai user messages for My Ticket actions. */
export function getTicketMutationErrorMessage(
  error: unknown,
  action: "cancel_workshop" | "cancel_qa" | "join_qa",
): string {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      return "เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง";
    }
    if (error.status === 429) {
      return "ทำรายการถี่เกินไป กรุณารอสักครู่แล้วลองใหม่";
    }
    if (action === "cancel_workshop") {
      if (error.status === 409) {
        return "ไม่สามารถยกเลิกได้ เนื่องจากคุณเช็กอินเข้าร่วม Workshop แล้ว";
      }
      if (error.status === 404) {
        return "ไม่พบข้อมูลการลงทะเบียน Workshop นี้";
      }
    }
    if (action === "cancel_qa") {
      if (error.status === 409) {
        return "ไม่สามารถยกเลิกคิวได้ เนื่องจากคิวถูกเรียกหรือสิ้นสุดแล้ว";
      }
      if (error.status === 404) {
        return "ไม่พบบัตรคิว Q&A นี้";
      }
    }
    if (action === "join_qa") {
      if (error.status === 409) {
        return "ไม่สามารถเข้าคิวได้ คิวอาจปิดรับแล้วหรือคุณมีคิวที่ยังใช้งานอยู่";
      }
      if (error.status === 404) {
        return "ไม่พบรอบ Q&A ที่เปิดรับคิวในขณะนี้";
      }
    }
    if (error.message) {
      return error.message;
    }
  }

  switch (action) {
    case "cancel_workshop":
      return "ยกเลิกลงทะเบียน Workshop ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";
    case "cancel_qa":
      return "ยกเลิกคิว Q&A ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";
    case "join_qa":
      return "เข้าคิว Q&A ไม่สำเร็จ กรุณาลองใหม่อีกครั้ง";
  }
}
