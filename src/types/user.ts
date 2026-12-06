import type { EducationLevel, Region, Title } from "@/features/auth/schemas/options";

// Mirrors UserRow / UserProfile in the backend (src/schema/user-schema.ts).
export interface UserProfile {
  id: string;
  username: string;
  email: string;
  role: "user" | "admin";
  title: Title;
  first_name: string;
  last_name: string;
  nickname: string;
  phone: string;
  emergency_phone: string;
  region: Region;
  education_level: EducationLevel;
  school: string;
  created_at: string;
}
