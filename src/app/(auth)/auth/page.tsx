import { AuthTabs } from "@/features/auth/components/auth-tabs";

export default function AuthPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-deep-ocean to-deep-midnight">
      <div className="mx-auto flex min-h-screen w-full max-w-[402px] flex-col">
        <AuthTabs />
      </div>
    </main>
  );
}
