import { api, type ApiMessageResponse, type ApiSuccessResponse } from "@/lib/api";

export interface EmailVerificationStatus {
  confirmed: boolean;
}

/** GET /api/auth/verification-status?email=... — checks whether a pending email has been confirmed. */
export async function getEmailVerificationStatus(
  email: string,
  signal?: AbortSignal,
): Promise<EmailVerificationStatus> {
  const { data } = await api.get<ApiSuccessResponse<EmailVerificationStatus>>(
    "/auth/verification-status",
    {
      params: {
        email: email.trim().toLowerCase(),
      },
      signal,
    },
  );
  return data.data;
}

/** POST /api/auth/resend-confirmation — re-sends the confirmation email to a pending registrant. */
export async function resendConfirmationEmail(email: string): Promise<{ message: string }> {
  const { data } = await api.post<ApiMessageResponse>("/auth/resend-confirmation", {
    email: email.trim().toLowerCase(),
  });
  return data.data;
}
