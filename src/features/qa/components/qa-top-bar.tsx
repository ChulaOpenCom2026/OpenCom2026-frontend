"use client";

import { useRouter } from "next/navigation";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { TopBar } from "@/features/landing/components/top-bar";

export interface QaTopBarProps {
  /** Optional explicit back destination URL; defaults to history back or "/". */
  backHref?: string;
  /** Stick to the top of the viewport while scrolling (default: true). */
  sticky?: boolean;
  className?: string;
}

export function QaTopBar({ backHref, sticky = true, className }: QaTopBarProps = {}) {
  const router = useRouter();
  const { data: user } = useCurrentUser();

  function handleBack() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/");
  }

  return (
    <TopBar
      user={user}
      time={user ? "Back" : "Guest"}
      backHref={backHref}
      onBack={backHref ? undefined : handleBack}
      sticky={sticky}
      className={className}
    />
  );
}
