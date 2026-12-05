"use client";

import { useMutation } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { resendConfirmationEmail } from "../api/email-verification.api";
import { ChangeEmailForm } from "./change-email-form";
import { pixelButtonClass, pixelOutlineButtonClass } from "./field-shell";

const RESEND_COOLDOWN_S = 60;
const LINK_EXPIRES_MIN = 15;

export function CheckEmailView() {
  const searchParams = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [mode, setMode] = useState<"check" | "change">("check");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  const resend = useMutation({ mutationFn: resendConfirmationEmail });

  function handleResend() {
    resend.mutate(email, {
      onSuccess: () => {
        toast.success("ส่งอีเมลยืนยันใหม่แล้ว");
        setCooldown(RESEND_COOLDOWN_S);
      },
      onError: () => toast.error("ส่งอีเมลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง"),
    });
  }

  function handleEmailChanged(newEmail: string) {
    setEmail(newEmail);
    setMode("check");
    setCooldown(RESEND_COOLDOWN_S);
    // Keep the URL in sync so a refresh still shows the new address.
    window.history.replaceState(null, "", `?email=${encodeURIComponent(newEmail)}`);
  }

  if (mode === "change") {
    return (
      <main className="min-h-screen bg-deep-ocean">
        <div className="mx-auto w-full max-w-md pt-24">
          <ChangeEmailForm
            currentEmail={email}
            onChanged={handleEmailChanged}
            onCancel={() => setMode("check")}
          />
        </div>
      </main>
    );
  }

  const resendDisabled = !email || resend.isPending || cooldown > 0;

  return (
    <main className="min-h-screen bg-white text-deep-ocean">
      <div className="mx-auto flex w-full max-w-md flex-col items-center px-6 pt-20 pb-16 text-center">
        <MailCheckIllustration />

        <h1 className="mt-8 text-3xl font-bold tracking-tight text-black">Check your Email</h1>

        <p className="mt-4 text-sm leading-relaxed text-twilight-indigo">
          ทางเราได้ส่งอีเมลยืนยันไปยัง{" "}
          <span className="font-bold text-deep-ocean">{email || "อีเมลของคุณ"}</span> แล้ว
          <br />
          กรุณากดลิงก์ในอีเมลภายใน {LINK_EXPIRES_MIN} นาที
        </p>

        <div className="mt-16 flex w-full flex-col gap-8">
          <Button
            type="button"
            onClick={handleResend}
            disabled={resendDisabled}
            className={pixelButtonClass}
          >
            {resend.isPending
              ? "กำลังส่ง..."
              : cooldown > 0
                ? `ส่งอีเมลมาใหม่ (${cooldown} วิ)`
                : "ส่งอีเมลมาใหม่"}
          </Button>
          <Button type="button" onClick={() => setMode("change")} className={pixelOutlineButtonClass}>
            เปลี่ยนอีเมล
          </Button>
        </div>
      </div>
    </main>
  );
}

function MailCheckIllustration() {
  return (
    <svg width="140" height="116" viewBox="0 0 140 116" fill="none" aria-hidden>
      {/* envelope back */}
      <path d="M6 46 70 6l64 40v64H6z" fill="var(--color-dreamy-sky)" />
      {/* letter */}
      <rect x="30" y="14" width="80" height="62" fill="#fff" stroke="var(--color-deep-ocean)" strokeWidth="1.5" />
      <path d="m48 44 14 14 30-32" stroke="var(--color-lotus-pink)" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
      {/* envelope front */}
      <path d="M6 46 70 84l64-38v64H6z" fill="#fff" stroke="var(--color-deep-ocean)" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M18 92h14" stroke="var(--color-moonlit-lavender)" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M18 98h30M18 104h30" stroke="var(--color-dreamy-sky)" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}
