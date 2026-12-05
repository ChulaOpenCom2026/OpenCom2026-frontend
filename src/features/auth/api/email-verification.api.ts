// MOCK: the backend has no email-verification endpoints yet.
// Swap each function body for the real API call (e.g. api.post("/auth/resend-confirmation", ...))
// once the backend is ready; components only depend on these signatures.

const MOCK_DELAY_MS = 800;

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Re-send the confirmation link to `email`. */
export async function resendConfirmationEmail(email: string): Promise<{ email: string }> {
  await wait(MOCK_DELAY_MS);
  return { email };
}

/** Change the (unconfirmed) account email and send a new confirmation link to it. */
export async function changeConfirmationEmail(input: {
  currentEmail: string;
  newEmail: string;
  password: string;
}): Promise<{ email: string }> {
  await wait(MOCK_DELAY_MS);
  return { email: input.newEmail };
}
