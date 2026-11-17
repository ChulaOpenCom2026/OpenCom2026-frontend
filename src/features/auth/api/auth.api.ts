import { api, request } from "@/lib/api/client";
import type { UserProfile } from "@/types/user";
import type { LoginValues } from "../schemas/login.schema";
import type { RegisterValues } from "../schemas/register.schema";

// The form uses camelCase; the backend API uses snake_case column names.
export type RegisterResult = UserProfile | { requires_email_confirmation: true };

export function registerUser(values: RegisterValues) {
  return request<RegisterResult>(
    api.post("/auth/register", {
      email: values.email,
      password: values.password,
      title: values.title,
      username: values.username,
      first_name: values.firstName,
      last_name: values.lastName,
      nickname: values.nickname,
      education_level: values.educationLevel,
      school: values.school,
      region: values.region,
      phone: values.phone,
      emergency_tel: values.emergencyTel,
    }),
  );
}

export function loginUser(values: LoginValues) {
  return request<UserProfile>(api.post("/auth/login", values));
}

export function logoutUser() {
  return request<{ signed_out: true }>(api.post("/auth/logout"));
}
