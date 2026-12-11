"use client";

import {
  keepPreviousData,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { ApiError } from "@/lib/api";
import {
  completeLostFoundItem,
  createLostFoundItem,
  createLostFoundUploadUrl,
  deleteLostFoundItem,
  getAdminLostFoundItemById,
  getAdminLostFoundItems,
  getLostFoundItemById,
  getLostFoundItems,
  lookupUserByUsername,
  updateLostFoundItem,
  uploadLostFoundImageToSignedUrl,
} from "../api/lost-found.api";
import type {
  CompleteLostFoundItemInput,
  CreateLostFoundItemInput,
  CreateLostFoundUploadUrlInput,
  LostFoundListQueryParams,
  LostFoundListResponse,
  LostFoundStatus,
  LostFoundUploadContentType,
  PublicLostFoundItem,
  UpdateLostFoundItemInput,
} from "../types";
import { LOST_FOUND_TABS, UI_STATUS_TO_API_TAB } from "../utils";

export const LOST_FOUND_QUERY_KEYS = {
  all: ["lost-found"] as const,
  publicLists: () => ["lost-found", "public", "list"] as const,
  publicList: (params: LostFoundListQueryParams) =>
    ["lost-found", "public", "list", params] as const,
  publicDetails: () => ["lost-found", "public", "detail"] as const,
  publicDetail: (itemId: string) => ["lost-found", "public", "detail", itemId] as const,
  adminLists: () => ["lost-found", "admin", "list"] as const,
  adminList: (params: LostFoundListQueryParams) =>
    ["lost-found", "admin", "list", params] as const,
  adminDetails: () => ["lost-found", "admin", "detail"] as const,
  adminDetail: (itemId: string) => ["lost-found", "admin", "detail", itemId] as const,
};

/** Public paginated listing for a single Lost & Found query (tab/type/search/page). */
export function useLostFoundItems(
  params: LostFoundListQueryParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: LOST_FOUND_QUERY_KEYS.publicList(params),
    queryFn: () => getLostFoundItems(params),
    enabled,
    staleTime: 30_000,
    placeholderData: keepPreviousData,
  });
}

/**
 * Queries all three public tabs (Lost, Found, Done) in parallel for the current search term
 * so every tab badge shows an accurate live total count and tab switching is instantaneous.
 */
export function useLostFoundTabs(
  search: string,
  pageByTab: Record<LostFoundStatus, number>,
  pageSize = 4,
  enabled = true,
) {
  const trimmedSearch = search.trim() || undefined;

  const results = useQueries({
    queries: LOST_FOUND_TABS.map((status) => {
      const params: LostFoundListQueryParams = {
        tab: UI_STATUS_TO_API_TAB[status],
        search: trimmedSearch,
        page: pageByTab[status],
        pageSize,
      };

      return {
        queryKey: LOST_FOUND_QUERY_KEYS.publicList(params),
        queryFn: () => getLostFoundItems(params),
        enabled,
        staleTime: 30_000,
        placeholderData: keepPreviousData,
      };
    }),
  });

  return {
    Lost: results[0],
    Found: results[1],
    Done: results[2],
  };
}

/**
 * Public item detail query (`GET /api/lost-found/:itemId`).
 * Seeds `initialData` from any already-cached public list so opening a card from Home
 * paints immediately while still revalidating fresh detail from the backend.
 */
export function useLostFoundItem(itemId: string, enabled = true) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: LOST_FOUND_QUERY_KEYS.publicDetail(itemId),
    queryFn: () => getLostFoundItemById(itemId),
    enabled: enabled && Boolean(itemId),
    staleTime: 30_000,
    retry: (failureCount, error) => {
      if (error instanceof ApiError && (error.status === 400 || error.status === 404)) {
        return false;
      }
      return failureCount < 1;
    },
    initialData: () => {
      const cachedLists = queryClient.getQueriesData<LostFoundListResponse<PublicLostFoundItem>>({
        queryKey: LOST_FOUND_QUERY_KEYS.publicLists(),
      });

      for (const [, listData] of cachedLists) {
        const match = listData?.items.find((item) => item.id === itemId);
        if (match) {
          return match;
        }
      }
      return undefined;
    },
    initialDataUpdatedAt: () => {
      const cachedStates = queryClient.getQueryCache().findAll({
        queryKey: LOST_FOUND_QUERY_KEYS.publicLists(),
      });
      let latest = 0;
      for (const query of cachedStates) {
        if (query.state.dataUpdatedAt > latest) {
          latest = query.state.dataUpdatedAt;
        }
      }
      return latest || undefined;
    },
  });
}

/** Admin paginated listing (`GET /api/lost-found/admin`). */
export function useAdminLostFoundItems(
  params: LostFoundListQueryParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: LOST_FOUND_QUERY_KEYS.adminList(params),
    queryFn: () => getAdminLostFoundItems(params),
    enabled,
    staleTime: 15_000,
    placeholderData: keepPreviousData,
  });
}

/**
 * Admin parallel tab queries (`GET /api/lost-found/admin`) for Lost, Found, and Done tabs
 * so tab badge counts stay live and tab switches render immediately.
 */
export function useAdminLostFoundTabs(
  search: string,
  pageByTab: Record<LostFoundStatus, number>,
  pageSize = 20,
  enabled = true,
) {
  const trimmedSearch = search.trim() || undefined;

  const results = useQueries({
    queries: LOST_FOUND_TABS.map((status) => {
      const params: LostFoundListQueryParams = {
        tab: UI_STATUS_TO_API_TAB[status],
        search: trimmedSearch,
        page: pageByTab[status],
        pageSize,
      };

      return {
        queryKey: LOST_FOUND_QUERY_KEYS.adminList(params),
        queryFn: () => getAdminLostFoundItems(params),
        enabled,
        staleTime: 15_000,
        placeholderData: keepPreviousData,
      };
    }),
  });

  return {
    Lost: results[0],
    Found: results[1],
    Done: results[2],
  };
}

/** Admin mutation: verify a registered participant by username (`GET /api/users/username/:username`). */
export function useLookupUserByUsername() {
  return useMutation({
    mutationFn: (username: string) => lookupUserByUsername(username),
  });
}

/**
 * Admin full item detail (`GET /api/lost-found/admin/:itemId`).
 * Always refetches on mount and clears cache on unmount so short-lived signed URLs
 * for private claim evidence photos are fresh and not retained in memory.
 */
export function useAdminLostFoundItem(itemId: string, enabled = true) {
  return useQuery({
    queryKey: LOST_FOUND_QUERY_KEYS.adminDetail(itemId),
    queryFn: () => getAdminLostFoundItemById(itemId),
    enabled: enabled && Boolean(itemId),
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: "always",
    refetchOnWindowFocus: false,
  });
}

/** Admin mutation: generate a signed Supabase Storage upload URL (`POST /api/lost-found/uploads/presign`). */
export function useCreateLostFoundUploadUrl() {
  return useMutation({
    mutationFn: (input: CreateLostFoundUploadUrlInput) => createLostFoundUploadUrl(input),
  });
}

/** Admin helper mutation: presign + HTTP PUT an image file in a single step, returning the storage path & public URL. */
export function useUploadLostFoundImage() {
  return useMutation({
    mutationFn: async ({
      file,
      purpose,
      contentType,
    }: {
      file: Blob;
      purpose: CreateLostFoundUploadUrlInput["purpose"];
      contentType: LostFoundUploadContentType;
    }) => {
      const presigned = await createLostFoundUploadUrl({
        purpose,
        content_type: contentType,
      });
      await uploadLostFoundImageToSignedUrl(presigned.upload_url, file, contentType);
      return presigned;
    },
  });
}

/** Admin mutation: create a Lost or Found item report (`POST /api/lost-found`). */
export function useCreateLostFoundItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateLostFoundItemInput) => createLostFoundItem(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: LOST_FOUND_QUERY_KEYS.all });
    },
  });
}

/** Admin mutation: update an open Lost or Found item (`PATCH /api/lost-found/:itemId`). */
export function useUpdateLostFoundItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ itemId, input }: { itemId: string; input: UpdateLostFoundItemInput }) =>
      updateLostFoundItem(itemId, input),
    onSuccess: (updated) => {
      queryClient.setQueryData(LOST_FOUND_QUERY_KEYS.adminDetail(updated.id), updated);
      void queryClient.invalidateQueries({ queryKey: LOST_FOUND_QUERY_KEYS.all });
    },
  });
}

/** Admin mutation: delete a Lost or Found item (`DELETE /api/lost-found/:itemId`). */
export function useDeleteLostFoundItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (itemId: string) => deleteLostFoundItem(itemId),
    onSuccess: (_message, itemId) => {
      queryClient.removeQueries({ queryKey: LOST_FOUND_QUERY_KEYS.publicDetail(itemId) });
      queryClient.removeQueries({ queryKey: LOST_FOUND_QUERY_KEYS.adminDetail(itemId) });
      void queryClient.invalidateQueries({ queryKey: LOST_FOUND_QUERY_KEYS.all });
    },
  });
}

/** Admin mutation: verify claimer & complete a Lost or Found item (`POST /api/lost-found/:itemId/complete`). */
export function useCompleteLostFoundItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      itemId,
      input,
    }: {
      itemId: string;
      input: CompleteLostFoundItemInput;
    }) => completeLostFoundItem(itemId, input),
    onSuccess: (completed) => {
      queryClient.setQueryData(LOST_FOUND_QUERY_KEYS.adminDetail(completed.id), completed);
      void queryClient.invalidateQueries({ queryKey: LOST_FOUND_QUERY_KEYS.all });
    },
  });
}

/** Converts Lost & Found API errors into friendly Thai user messages. */
export function getLostFoundErrorMessage(
  error: unknown,
  fallback = "ไม่สามารถโหลดข้อมูล Lost & Found ได้ กรุณาลองใหม่อีกครั้ง",
): string {
  if (error instanceof ApiError) {
    if (error.status === 404) {
      return "ไม่พบรายการสิ่งของนี้ หรือรายการอาจถูกลบไปแล้ว";
    }
    if (error.status === 401) {
      return "กรุณาเข้าสู่ระบบใหม่อีกครั้ง";
    }
    if (error.status === 403) {
      return "คุณไม่มีสิทธิ์ในการดำเนินการนี้";
    }
    if (error.status === 409) {
      return "รายการนี้ดำเนินการเสร็จสิ้นไปแล้ว ไม่สามารถแก้ไขได้";
    }
    if (error.message) {
      return error.message;
    }
  }
  return fallback;
}
