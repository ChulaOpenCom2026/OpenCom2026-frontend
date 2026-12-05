import { Suspense } from "react";
import { CheckEmailView } from "@/features/auth/components/check-email-view";

// CheckEmailView reads ?email= on the client, so it must sit inside <Suspense>
// for the rest of the route to stay prerendered.
export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-white" />}>
      <CheckEmailView />
    </Suspense>
  );
}
