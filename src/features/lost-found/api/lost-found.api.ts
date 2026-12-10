import {
  api,
  ApiError,
  type ApiMessageResponse,
  type ApiSuccessResponse,
} from "@/lib/api";
import {
  adminLostFoundItemSchema,
  adminLostFoundListResponseSchema,
  lostFoundUploadUrlResponseSchema,
  publicLostFoundItemSchema,
  publicLostFoundListResponseSchema,
  userLookupSummarySchema,
} from "../schemas/lost-found.schema";
import type {
  AdminLostFoundItem,
  CompleteLostFoundItemInput,
  CreateLostFoundItemInput,
  CreateLostFoundUploadUrlInput,
  LostFoundListQueryParams,
  LostFoundListResponse,
  LostFoundUploadContentType,
  LostFoundUploadUrlResponse,
  PublicLostFoundItem,
  UpdateLostFoundItemInput,
  UserLookupSummary,
} from "../types";

function buildListQueryParams(params?: LostFoundListQueryParams): Record<string, string | number> {
  if (!params) {
    return {};
  }

  const query: Record<string, string | number> = {};
  if (params.tab) {
    query.tab = params.tab;
  }
  if (params.type) {
    query.type = params.type;
  }
  const trimmedSearch = params.search?.trim();
  if (trimmedSearch) {
    query.search = trimmedSearch;
  }
  if (params.page !== undefined) {
    query.page = params.page;
  }
  if (params.pageSize !== undefined) {
    query.pageSize = params.pageSize;
  }
  return query;
}

/** GET /api/lost-found — public read-only paginated listing for Lost, Found, and Completed tabs */
export async function getLostFoundItems(
  params?: LostFoundListQueryParams,
): Promise<LostFoundListResponse<PublicLostFoundItem>> {
  const { data } = await api.get<ApiSuccessResponse<unknown>>("/lost-found", {
    params: buildListQueryParams(params),
  });
  return publicLostFoundListResponseSchema.parse(data.data);
}

/** GET /api/lost-found/:itemId — public read-only detail for a single Lost & Found item */
export async function getLostFoundItemById(itemId: string): Promise<PublicLostFoundItem> {
  const { data } = await api.get<ApiSuccessResponse<unknown>>(
    `/lost-found/${encodeURIComponent(itemId)}`,
  );
  return publicLostFoundItemSchema.parse(data.data);
}

/** GET /api/lost-found/admin — admin paginated listing with reporter & claimer PII */
export async function getAdminLostFoundItems(
  params?: LostFoundListQueryParams,
): Promise<LostFoundListResponse<AdminLostFoundItem>> {
  const { data } = await api.get<ApiSuccessResponse<unknown>>("/lost-found/admin", {
    params: buildListQueryParams(params),
  });
  return adminLostFoundListResponseSchema.parse(data.data);
}

/** GET /api/lost-found/admin/:itemId — admin detail for a single Lost & Found item */
export async function getAdminLostFoundItemById(itemId: string): Promise<AdminLostFoundItem> {
  const { data } = await api.get<ApiSuccessResponse<unknown>>(
    `/lost-found/admin/${encodeURIComponent(itemId)}`,
  );
  return adminLostFoundItemSchema.parse(data.data);
}

/** POST /api/lost-found/uploads/presign — issue one-time signed Supabase Storage upload URL */
export async function createLostFoundUploadUrl(
  input: CreateLostFoundUploadUrlInput,
): Promise<LostFoundUploadUrlResponse> {
  const { data } = await api.post<ApiSuccessResponse<unknown>>(
    "/lost-found/uploads/presign",
    input,
  );
  return lostFoundUploadUrlResponseSchema.parse(data.data);
}

/** Uploads an image blob directly to the signed Supabase Storage URL returned by presign. */
export async function uploadLostFoundImageToSignedUrl(
  uploadUrl: string,
  file: Blob,
  contentType: LostFoundUploadContentType,
): Promise<void> {
  const response = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": contentType,
    },
    body: file,
  });

  if (!response.ok) {
    throw new ApiError(
      "อัปโหลดรูปภาพไม่สำเร็จ กรุณาลองใหม่อีกครั้ง",
      response.status,
      "UPLOAD_FAILED",
    );
  }
}

/** POST /api/lost-found — admin create a Lost or Found item report */
export async function createLostFoundItem(
  input: CreateLostFoundItemInput,
): Promise<AdminLostFoundItem> {
  const { data } = await api.post<ApiSuccessResponse<unknown>>("/lost-found", input);
  return adminLostFoundItemSchema.parse(data.data);
}

/** PATCH /api/lost-found/:itemId — admin update an open Lost or Found item */
export async function updateLostFoundItem(
  itemId: string,
  input: UpdateLostFoundItemInput,
): Promise<AdminLostFoundItem> {
  const { data } = await api.patch<ApiSuccessResponse<unknown>>(
    `/lost-found/${encodeURIComponent(itemId)}`,
    input,
  );
  return adminLostFoundItemSchema.parse(data.data);
}

/** DELETE /api/lost-found/:itemId — admin delete a Lost or Found item */
export async function deleteLostFoundItem(itemId: string): Promise<string> {
  const { data } = await api.delete<ApiMessageResponse>(
    `/lost-found/${encodeURIComponent(itemId)}`,
  );
  return data.data.message;
}

/** POST /api/lost-found/:itemId/complete — admin verify claimer and mark item completed */
export async function completeLostFoundItem(
  itemId: string,
  input: CompleteLostFoundItemInput,
): Promise<AdminLostFoundItem> {
  const { data } = await api.post<ApiSuccessResponse<unknown>>(
    `/lost-found/${encodeURIComponent(itemId)}/complete`,
    input,
  );
  return adminLostFoundItemSchema.parse(data.data);
}

/** GET /api/users/username/:username — admin lookup to verify a participant claimer */
export async function lookupUserByUsername(username: string): Promise<UserLookupSummary> {
  const { data } = await api.get<ApiSuccessResponse<unknown>>(
    `/users/username/${encodeURIComponent(username.trim())}`,
  );
  return userLookupSummarySchema.parse(data.data);
}
