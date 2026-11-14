import { AuthTabs } from "@/features/auth/components/auth-tabs";

export default function AuthPage() {
  return (
    <main className="min-h-screen bg-deep-ocean">
      <div className="mx-auto w-full max-w-md">
        {/* TODO: hero section / logo (design not final) */}
        <div className="h-24" />
        <AuthTabs />
      </div>
    </main>
  );
}
