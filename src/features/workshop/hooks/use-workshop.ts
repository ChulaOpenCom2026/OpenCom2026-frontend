"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "@/lib/api";
import {
  cancelWorkshopRegistration,
  checkinWorkshopSession,
  getMyWorkshopRegistration,
  getWorkshopCatalog,
  registerWorkshopSession,
} from "../api/workshop.api";
import type { MyWorkshopTicket } from "../types";

export const WORKSHOP_CATALOG_QUERY_KEY = ["workshops", "catalog"] as const;
export const WORKSHOP_MY_TICKET_QUERY_KEY = ["workshops", "my-ticket"] as const;

export function useWorkshopCatalog(enabled = true) {
  return useQuery({
    queryKey: WORKSHOP_CATALOG_QUERY_KEY,
    queryFn: getWorkshopCatalog,
    enabled,
    staleTime: 30_000,
    refetchInterval: false,
  });
}

export function useMyWorkshopTicket(enabled: boolean) {
  return useQuery({
    queryKey: WORKSHOP_MY_TICKET_QUERY_KEY,
    queryFn: getMyWorkshopRegistration,
    enabled,
    retry: false,
    staleTime: 15_000,
  });
}

export function useRegisterWorkshopSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sessionId, qrToken }: { sessionId: string; qrToken: string }) =>
      registerWorkshopSession(sessionId, qrToken),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: WORKSHOP_MY_TICKET_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: WORKSHOP_CATALOG_QUERY_KEY });
    },
  });
}

export function useCheckinWorkshopSession() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sessionId, qrToken }: { sessionId: string; qrToken: string }) =>
      checkinWorkshopSession(sessionId, qrToken),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: WORKSHOP_MY_TICKET_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: WORKSHOP_CATALOG_QUERY_KEY });
    },
    onError: (error) => {
      if (error instanceof ApiError && error.status === 409) {
        void queryClient.invalidateQueries({ queryKey: WORKSHOP_MY_TICKET_QUERY_KEY });
      }
    },
  });
}

export function useCancelWorkshopRegistration() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (registrationId: string) => cancelWorkshopRegistration(registrationId),
    onSuccess: (_data, registrationId) => {
      queryClient.setQueryData<MyWorkshopTicket[]>(WORKSHOP_MY_TICKET_QUERY_KEY, (prev) =>
        prev ? prev.filter((ticket) => ticket.registration_id !== registrationId) : [],
      );
      void queryClient.invalidateQueries({ queryKey: WORKSHOP_MY_TICKET_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: WORKSHOP_CATALOG_QUERY_KEY });
    },
  });
}
