import type { LostFoundItem } from "./types";

/**
 * Mock Lost & Found items matching Figma [USER] Home frames
 * (4 Lost, 3 Found, 1 Done) until the Lost & Found backend API is wired.
 */
export const MOCK_LOST_FOUND_ITEMS: readonly LostFoundItem[] = [
  {
    id: "lf-lost-1",
    name: "ตุ๊กตาอ้ายเรนหลับคร่อก",
    status: "Lost",
    time: "10:30",
    location: "ลานเกียร์",
    imageUrl: "/images/lost-found/placeholder-plushie.png",
  },
  {
    id: "lf-lost-2",
    name: "ตุ๊กตาอ้ายเรนหลับคร่อก",
    status: "Lost",
    time: "10:30",
    location: "ลานเกียร์",
    imageUrl: "/images/lost-found/placeholder-plushie.png",
  },
  {
    id: "lf-lost-3",
    name: "ตุ๊กตาอ้ายเรนหลับคร่อก",
    status: "Lost",
    time: "10:30",
    location: "ลานเกียร์",
    imageUrl: "/images/lost-found/placeholder-plushie.png",
  },
  {
    id: "lf-lost-4",
    name: "ตุ๊กตาอ้ายเรนหลับคร่อก",
    status: "Lost",
    time: "10:30",
    location: "ลานเกียร์",
    imageUrl: "/images/lost-found/placeholder-plushie.png",
  },
  {
    id: "lf-found-1",
    name: "ตุ๊กตาอ้ายเรนหลับคร่อก",
    status: "Found",
    time: "10:30",
    imageUrl: "/images/lost-found/placeholder-plushie.png",
  },
  {
    id: "lf-found-2",
    name: "ตุ๊กตาอ้ายเรนหลับคร่อก",
    status: "Found",
    time: "10:30",
    imageUrl: "/images/lost-found/placeholder-plushie.png",
  },
  {
    id: "lf-found-3",
    name: "ตุ๊กตาอ้ายเรนหลับคร่อก",
    status: "Found",
    time: "10:30",
    imageUrl: "/images/lost-found/placeholder-plushie.png",
  },
  {
    id: "lf-done-1",
    name: "ตุ๊กตาอ้ายเรนหลับคร่อก",
    status: "Done",
    time: "10:30",
    imageUrl: "/images/lost-found/placeholder-plushie.png",
  },
];
