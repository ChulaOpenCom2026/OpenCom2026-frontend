import { Suspense } from "react";
import { AuthTabs } from "@/features/auth/components/auth-tabs";

export default function AuthPage() {
  return (
    <main className="min-h-dvh bg-gradient-to-b from-deep-ocean to-deep-midnight">
      <div className="mx-auto flex min-h-dvh w-full max-w-[402px] flex-col sm:shadow-[0_0_48px_rgba(0,0,0,0.35)]">
        <Suspense fallback={null}>
          <AuthTabs />
        </Suspense>
      </div>
    </main>
  );
}
