import axios, { isAxiosError } from "axios";

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiMessageResponse {
  success: true;
  data: {
    message: string;
  };
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

const rawApiUrl = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000").replace(/\/+$/, "");

export const API_BASE_URL = `${rawApiUrl}/api`;

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (isAxiosError<Partial<ApiErrorResponse>>(error)) {
    const status = error.response?.status ?? 0;
    const payload = error.response?.data?.error;

    if (payload?.message) {
      return new ApiError(payload.message, status, payload.code ?? "API_ERROR");
    }

    if (!error.response) {
      return new ApiError("ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาลองใหม่อีกครั้ง", 0, "NETWORK_ERROR");
    }

    return new ApiError(error.message || "เกิดข้อผิดพลาดในการเชื่อมต่อ", status, "API_ERROR");
  }

  if (error instanceof Error) {
    return new ApiError(error.message, 0, "UNKNOWN_ERROR");
  }

  return new ApiError("เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ", 0, "UNKNOWN_ERROR");
}

api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(toApiError(error)),
);
