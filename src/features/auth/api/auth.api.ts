import {
  api,
  ApiError,
  type ApiMessageResponse,
  type ApiSuccessResponse,
} from "@/lib/api";
import type { UserProfile } from "@/types/user";
import type { LoginValues } from "../schemas/login.schema";
import type { EducationLevel, Region, Title } from "../schemas/options";
import type { RegisterValues } from "../schemas/register.schema";

export interface RegisterRequestBody {
  email: string;
  password: string;
  profile: {
    username: string;
    title: Title;
    first_name: string;
    last_name: string;
    phone: string;
    nickname: string;
    region: Region;
    education_level: EducationLevel;
    school: string;
    emergency_phone: string;
  };
}

export interface LoginRequestBody {
  username: string;
  password: string;
}

interface UserEnvelope {
  user: UserProfile;
}

export function toRegisterPayload(values: RegisterValues): RegisterRequestBody {
  return {
    email: values.email.trim().toLowerCase(),
    password: values.password,
    profile: {
      username: values.username.trim().toLowerCase(),
      title: values.title,
      first_name: values.firstName.trim(),
      last_name: values.lastName.trim(),
      phone: values.phone.trim(),
      nickname: values.nickname.trim(),
      region: values.region,
      education_level: values.educationLevel,
      school: values.school.trim(),
      emergency_phone: values.emergencyTel.trim(),
    },
  };
}

/** POST /api/auth/register */
export async function registerUser(values: RegisterValues): Promise<{ message: string }> {
  const { data } = await api.post<ApiMessageResponse>("/auth/register", toRegisterPayload(values));
  return data.data;
}

/** POST /api/auth/login — authenticates credentials and sets HttpOnly session cookies */
export async function loginUser(values: LoginValues): Promise<UserProfile> {
  const payload: LoginRequestBody = {
    username: values.username.trim().toLowerCase(),
    password: values.password,
  };
  const { data } = await api.post<ApiSuccessResponse<UserEnvelope>>("/auth/login", payload);
  return data.data.user;
}

/** POST /api/auth/logout — revokes the current session and clears cookies */
export async function logoutUser(): Promise<{ message: string }> {
  const { data } = await api.post<ApiMessageResponse>("/auth/logout");
  return data.data;
}

/** GET /api/auth/me — returns the signed-in user profile, or null when unauthenticated (401) */
export async function getCurrentUser(): Promise<UserProfile | null> {
  try {
    const { data } = await api.get<ApiSuccessResponse<UserEnvelope>>("/auth/me");
    return data.data.user;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}
