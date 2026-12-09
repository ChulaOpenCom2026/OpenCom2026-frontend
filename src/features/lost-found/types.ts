export type LostFoundStatus = "Lost" | "Found" | "Done";

export interface LostFoundItem {
  id: string;
  name: string;
  status: LostFoundStatus;
  /** Time string formatted as HH:MM (e.g. "10:30"). */
  time: string;
  /** Location shown on Lost cards (e.g. "ลานเกียร์"). */
  location?: string;
  imageUrl: string;
}
