"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getAdminQaMetrics,
  getAdminUserMetrics,
  getAdminWorkshopMetrics,
  getAdminWorkshopSessionRegistrants,
} from "../api/admin-monitor.api";

export const ADMIN_USER_METRICS_KEY = ["admin", "monitor", "users"] as const;
export const ADMIN_QA_METRICS_KEY = ["admin", "monitor", "qa"] as const;
export const ADMIN_WORKSHOP_METRICS_KEY = ["admin", "monitor", "workshops"] as const;

export function adminSessionRegistrantsKey(sessionId: string) {
  return ["admin", "monitor", "workshops", "sessions", sessionId, "registrants"] as const;
}

export function useAdminUserMetrics(enabled: boolean) {
  return useQuery({
    queryKey: ADMIN_USER_METRICS_KEY,
    queryFn: getAdminUserMetrics,
    enabled,
    staleTime: 15_000,
    refetchInterval: false,
  });
}

export function useAdminQaMetrics(enabled: boolean) {
  return useQuery({
    queryKey: ADMIN_QA_METRICS_KEY,
    queryFn: getAdminQaMetrics,
    enabled,
    staleTime: 15_000,
    refetchInterval: false,
  });
}

export function useAdminWorkshopMetrics(enabled: boolean) {
  return useQuery({
    queryKey: ADMIN_WORKSHOP_METRICS_KEY,
    queryFn: getAdminWorkshopMetrics,
    enabled,
    staleTime: 15_000,
    refetchInterval: false,
  });
}

export function useAdminWorkshopSessionRegistrants(sessionId: string | null, enabled: boolean) {
  return useQuery({
    queryKey: adminSessionRegistrantsKey(sessionId ?? ""),
    queryFn: () => getAdminWorkshopSessionRegistrants(sessionId!),
    enabled: enabled && Boolean(sessionId),
    staleTime: 10_000,
    refetchInterval: false,
  });
}
