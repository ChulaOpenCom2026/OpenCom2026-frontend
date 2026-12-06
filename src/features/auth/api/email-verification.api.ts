import { api, type ApiMessageResponse } from "@/lib/api";

/** POST /api/auth/resend-confirmation — re-sends the confirmation email to a pending registrant. */
export async function resendConfirmationEmail(email: string): Promise<{ message: string }> {
  const { data } = await api.post<ApiMessageResponse>("/auth/resend-confirmation", {
    email: email.trim().toLowerCase(),
  });
  return data.data;
}
