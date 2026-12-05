import { CheckEmailView } from "@/features/auth/components/check-email-view";

// Lives under /auth/* so the floating navbar (hidden for /auth) never overlaps the buttons.
export default function VerifyEmailPage() {
  return <CheckEmailView />;
}
