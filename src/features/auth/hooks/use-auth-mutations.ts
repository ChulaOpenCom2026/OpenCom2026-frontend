import { useMutation } from "@tanstack/react-query";
import type { ApiError } from "@/lib/api/client";
import type { UserProfile } from "@/types/user";
import { loginUser, logoutUser, registerUser, type RegisterResult } from "../api/auth.api";
import type { LoginValues } from "../schemas/login.schema";
import type { RegisterValues } from "../schemas/register.schema";

export function useRegister() {
  return useMutation<RegisterResult, ApiError, RegisterValues>({ mutationFn: registerUser });
}

export function useLogin() {
  return useMutation<UserProfile, ApiError, LoginValues>({ mutationFn: loginUser });
}

export function useLogout() {
  return useMutation<{ signed_out: true }, ApiError>({ mutationFn: logoutUser });
}
