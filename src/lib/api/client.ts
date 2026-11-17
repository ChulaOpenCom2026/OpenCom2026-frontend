import axios, { isAxiosError } from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000",
  // The backend keeps the session in an HttpOnly cookie.
  withCredentials: true,
});

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHENTICATED"
  | "NOT_FOUND"
  | "CONFLICT"
  | "TOO_MANY_REQUESTS"
  | "INTERNAL_ERROR"
  | "NETWORK_ERROR";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ErrorBody = { success: false; error: { code: ApiErrorCode; message: string } };

/** Turn any thrown value into an ApiError using the backend's error envelope. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (isAxiosError<ErrorBody>(error)) {
    const body = error.response?.data;
    if (error.response && body && body.success === false && body.error) {
      return new ApiError(error.response.status, body.error.code, body.error.message);
    }
    if (!error.response) {
      return new ApiError(0, "NETWORK_ERROR", "Cannot reach the server");
    }
    return new ApiError(error.response.status, "INTERNAL_ERROR", error.message);
  }

  return new ApiError(500, "INTERNAL_ERROR", "Unexpected error");
}

/** Unwrap `{ success: true, data }` responses. */
export async function request<T>(promise: Promise<{ data: { success: true; data: T } }>) {
  try {
    const response = await promise;
    return response.data.data;
  } catch (error) {
    throw toApiError(error);
  }
}
