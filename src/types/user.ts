import type { EducationLevel, Region } from "@/features/auth/schemas/options";

// Mirrors UserRow in the backend (docs/api-contract.md > UserProfile).
export interface UserProfile {
  id: string;
  role: "user" | "admin";
  title: string;
  username: string;
  first_name: string;
  last_name: string;
  phone: string;
  emergency_tel: string;
  nickname: string;
  region: Region;
  education_level: EducationLevel;
  school: string;
  created_at: string;
  updated_at: string;
}
