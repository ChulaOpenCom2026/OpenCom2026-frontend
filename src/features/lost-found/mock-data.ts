import type { PublicLostFoundItem } from "./types";

/**
 * Fallback/sample Lost & Found items shaped identically to PublicLostFoundItem
 * (useful for local preview or tests).
 */
export const MOCK_LOST_FOUND_ITEMS: readonly PublicLostFoundItem[] = [
  {
    id: "lf-lost-1",
    type: "lost",
    status: "open",
    name: "ตุ๊กตาอ้ายเรนหลับคร่อก",
    description: null,
    occurred_at: "2026-12-12T10:30:00+07:00",
    location: "ลานเกียร์",
    image_url: "/images/lost-found/placeholder-plushie.png",
    reporter_nickname: null,
    completed_at: null,
    created_at: "2026-12-12T10:35:00+07:00",
    updated_at: "2026-12-12T10:35:00+07:00",
  },
];
