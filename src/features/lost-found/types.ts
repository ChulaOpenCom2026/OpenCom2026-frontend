export type LostFoundItemType = "lost" | "found";

export type LostFoundApiStatus = "open" | "completed";

/** Backend query tab values for GET /api/lost-found and GET /api/lost-found/admin */
export type LostFoundTab = "lost" | "found" | "completed";

/** UI tab labels matching Figma Category Tabs (Lost / Found / Done) */
export type LostFoundStatus = "Lost" | "Found" | "Done";

export type LostFoundClaimerType = "participant" | "external";

export type LostFoundUploadPurpose = "item" | "claim_evidence";

export type LostFoundUploadContentType = "image/jpeg" | "image/png" | "image/webp";

export interface PaginationMeta {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

/** Public item returned by GET /api/lost-found and GET /api/lost-found/:itemId */
export interface PublicLostFoundItem {
  id: string;
  type: LostFoundItemType;
  status: LostFoundApiStatus;
  name: string;
  description: string | null;
  occurred_at: string;
  location: string | null;
  image_url: string | null;
  reporter_nickname: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

/** Full admin item returned by admin Lost & Found endpoints */
export interface AdminLostFoundItem extends PublicLostFoundItem {
  image_path: string | null;
  reporter_phone: string | null;
  claimer_type: LostFoundClaimerType | null;
  claimer_user_id: string | null;
  claimer_username: string | null;
  claimer_name: string | null;
  claimer_phone: string | null;
  claimer_phone_verified: boolean;
  claim_evidence_image_path: string | null;
  claim_evidence_image_url: string | null;
  completed_by: string | null;
  created_by: string;
  updated_by: string | null;
}

export interface LostFoundListResponse<T = PublicLostFoundItem> {
  items: T[];
  pagination: PaginationMeta;
}

export interface LostFoundListQueryParams {
  tab?: LostFoundTab;
  type?: LostFoundItemType;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface CreateLostItemInput {
  type: "lost";
  name: string;
  description?: string | null;
  occurred_at: string;
  location?: string | null;
  reporter_nickname: string;
  reporter_phone: string;
  image_path?: string | null;
}

export interface CreateFoundItemInput {
  type: "found";
  name: string;
  description?: string | null;
  occurred_at: string;
  image_path: string;
}

export type CreateLostFoundItemInput = CreateLostItemInput | CreateFoundItemInput;

export interface UpdateLostFoundItemInput {
  name?: string;
  description?: string | null;
  occurred_at?: string;
  location?: string | null;
  reporter_nickname?: string;
  reporter_phone?: string;
  image_path?: string | null;
}

export interface CompleteParticipantClaimInput {
  claimer_type: "participant";
  claimer_username: string;
  claim_evidence_image_path: string;
}

export interface CompleteExternalClaimInput {
  claimer_type: "external";
  claimer_name: string;
  claimer_phone: string;
  claimer_phone_verified: true;
  claim_evidence_image_path: string;
}

export type CompleteLostFoundItemInput =
  | CompleteParticipantClaimInput
  | CompleteExternalClaimInput;

export interface CreateLostFoundUploadUrlInput {
  purpose: LostFoundUploadPurpose;
  content_type: LostFoundUploadContentType;
}

export interface LostFoundUploadUrlResponse {
  upload_url: string;
  token: string;
  path: string;
  /** Public URL for item photos; null for private claim evidence photos */
  public_url: string | null;
}

/** Registered participant summary returned by GET /api/users/username/:username */
export interface UserLookupSummary {
  id: string;
  username: string;
  title: string;
  first_name: string;
  last_name: string;
  nickname: string;
  school: string;
}
