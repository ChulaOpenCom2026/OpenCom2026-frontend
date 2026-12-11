import { z } from "zod";

export const lostFoundItemTypeSchema = z.enum(["lost", "found"]);

export const lostFoundApiStatusSchema = z.enum(["open", "completed"]);

export const lostFoundTabSchema = z.enum(["lost", "found", "completed"]);

export const lostFoundClaimerTypeSchema = z.enum(["participant", "external"]);

export const lostFoundUploadPurposeSchema = z.enum(["item", "claim_evidence"]);

export const lostFoundUploadContentTypeSchema = z.enum([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const paginationMetaSchema = z.object({
  total: z.number().int().min(0),
  page: z.number().int().min(1),
  pageSize: z.number().int().min(1),
  totalPages: z.number().int().min(0),
});

export const publicLostFoundItemSchema = z.object({
  id: z.string(),
  type: lostFoundItemTypeSchema,
  status: lostFoundApiStatusSchema,
  name: z.string(),
  description: z.string().nullable(),
  occurred_at: z.string(),
  location: z.string().nullable(),
  image_url: z.string().nullable(),
  reporter_nickname: z.string().nullable(),
  completed_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const adminLostFoundItemSchema = publicLostFoundItemSchema.extend({
  image_path: z.string().nullable(),
  reporter_phone: z.string().nullable(),
  claimer_type: lostFoundClaimerTypeSchema.nullable(),
  claimer_user_id: z.string().nullable(),
  claimer_username: z.string().nullable(),
  claimer_name: z.string().nullable(),
  claimer_phone: z.string().nullable(),
  claimer_phone_verified: z.boolean(),
  claim_evidence_image_path: z.string().nullable(),
  claim_evidence_image_url: z.string().nullable(),
  completed_by: z.string().nullable(),
  created_by: z.string(),
  updated_by: z.string().nullable(),
});

export const publicLostFoundListResponseSchema = z.object({
  items: z.array(publicLostFoundItemSchema),
  pagination: paginationMetaSchema,
});

export const adminLostFoundListResponseSchema = z.object({
  items: z.array(adminLostFoundItemSchema),
  pagination: paginationMetaSchema,
});

export const lostFoundUploadUrlResponseSchema = z.object({
  upload_url: z.string(),
  token: z.string(),
  path: z.string(),
  public_url: z.string().nullable(),
});

export const createLostItemSchema = z.object({
  type: z.literal("lost"),
  name: z.string().trim().min(1, "กรุณาระบุชื่อสิ่งของ").max(200),
  description: z.string().trim().min(1).max(1000).nullable().optional(),
  occurred_at: z.string().min(1, "กรุณาระบุเวลาที่หาย"),
  location: z.string().trim().min(1).max(200).nullable().optional(),
  reporter_nickname: z.string().trim().min(1, "กรุณาระบุชื่อเล่นผู้แจ้ง").max(100),
  reporter_phone: z.string().trim().min(1, "กรุณาระบุเบอร์โทรศัพท์ผู้แจ้ง"),
  image_path: z.string().nullable().optional(),
});

export const createFoundItemSchema = z.object({
  type: z.literal("found"),
  name: z.string().trim().min(1, "กรุณาระบุชื่อสิ่งของ").max(200),
  description: z.string().trim().min(1).max(1000).nullable().optional(),
  occurred_at: z.string().min(1, "กรุณาระบุเวลาที่พบ"),
  image_path: z.string().min(1, "กรุณาอัปโหลดรูปภาพสิ่งของที่พบ"),
});

export const createLostFoundItemSchema = z.discriminatedUnion("type", [
  createLostItemSchema,
  createFoundItemSchema,
]);

export const updateLostFoundItemSchema = z.object({
  name: z.string().trim().min(1).max(200).optional(),
  description: z.string().trim().min(1).max(1000).nullable().optional(),
  occurred_at: z.string().min(1).optional(),
  location: z.string().trim().min(1).max(200).nullable().optional(),
  reporter_nickname: z.string().trim().min(1).max(100).optional(),
  reporter_phone: z.string().trim().min(1).optional(),
  image_path: z.string().nullable().optional(),
});

export const completeParticipantClaimSchema = z.object({
  claimer_type: z.literal("participant"),
  claimer_username: z.string().trim().min(1, "กรุณาระบุ Username ผู้มารับคืน"),
  claim_evidence_image_path: z.string().min(1, "กรุณาอัปโหลดรูปหลักฐานการรับคืน"),
});

export const completeExternalClaimSchema = z.object({
  claimer_type: z.literal("external"),
  claimer_name: z.string().trim().min(1, "กรุณาระบุชื่อผู้มารับคืน").max(150),
  claimer_phone: z.string().trim().min(1, "กรุณาระบุเบอร์โทรศัพท์ผู้มารับคืน"),
  claimer_phone_verified: z.literal(true),
  claim_evidence_image_path: z.string().min(1, "กรุณาอัปโหลดรูปหลักฐานการรับคืน"),
});

export const completeLostFoundItemSchema = z.discriminatedUnion("claimer_type", [
  completeParticipantClaimSchema,
  completeExternalClaimSchema,
]);

export const createLostFoundUploadUrlSchema = z.object({
  purpose: lostFoundUploadPurposeSchema,
  content_type: lostFoundUploadContentTypeSchema,
});

export const userLookupSummarySchema = z.object({
  id: z.string(),
  username: z.string(),
  title: z.string(),
  first_name: z.string(),
  last_name: z.string(),
  nickname: z.string(),
  school: z.string(),
});
