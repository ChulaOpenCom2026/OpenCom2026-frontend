"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import {
  getEmailVerificationStatus,
  resendConfirmationEmail,
} from "../api/email-verification.api";
import {
  clearPendingEmail,
  getPendingEmail,
  getResendRemainingSeconds,
  startResendCooldown,
  subscribePendingEmail,
} from "../pending-email";
import {
  pixelActionButtonClass,
  pixelCooldownButtonClass,
  pixelOutlineButtonClass,
} from "./field-shell";

const LINK_EXPIRES_MIN = 15;
const VERIFICATION_POLL_INTERVAL_MS = 4000;

function formatCooldown(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function CheckEmailView() {
  const router = useRouter();
  const email = useSyncExternalStore(subscribePendingEmail, getPendingEmail, () => "");
  const cooldown = useSyncExternalStore(subscribePendingEmail, getResendRemainingSeconds, () => 0);
  const hasRedirectedRef = useRef(false);

  const normalizedEmail = email.trim().toLowerCase();

  const verificationStatus = useQuery({
    queryKey: ["auth", "verification-status", normalizedEmail],
    queryFn: ({ signal }) => getEmailVerificationStatus(normalizedEmail, signal),
    enabled: Boolean(normalizedEmail),
    refetchInterval: (query) =>
      query.state.data?.confirmed ? false : VERIFICATION_POLL_INTERVAL_MS,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: true,
    staleTime: 0,
    gcTime: 0,
    retry: false,
  });

  useEffect(() => {
    if (!verificationStatus.data?.confirmed || hasRedirectedRef.current) return;
    hasRedirectedRef.current = true;
    clearPendingEmail();
    toast.success("ยืนยันอีเมลสำเร็จแล้ว กรุณาเข้าสู่ระบบ");
    router.replace("/auth?tab=login");
  }, [verificationStatus.data?.confirmed, router]);

  const resend = useMutation({ mutationFn: resendConfirmationEmail });

  function handleResend() {
    resend.mutate(email, {
      onSuccess: () => {
        toast.success("ส่งอีเมลยืนยันใหม่แล้ว");
        startResendCooldown();
      },
      onError: (error) => {
        if (error instanceof ApiError) {
          if (error.status === 409) {
            if (hasRedirectedRef.current) return;
            hasRedirectedRef.current = true;
            toast.info("อีเมลนี้ได้รับการยืนยันแล้ว กรุณาเข้าสู่ระบบ");
            clearPendingEmail();
            router.replace("/auth?tab=login");
            return;
          }
          if (error.status === 404) {
            toast.error("ไม่พบรายการลงทะเบียนที่รอยืนยัน กรุณาลงทะเบียนใหม่");
            clearPendingEmail();
            router.push("/auth");
            return;
          }
          if (error.status === 429) {
            toast.error("ส่งคำขอถี่เกินไป กรุณารอสักครู่แล้วลองใหม่");
            startResendCooldown();
            return;
          }
          toast.error(error.message);
          return;
        }
        toast.error("ส่งอีเมลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง");
      },
    });
  }

  function handleChangeEmail() {
    clearPendingEmail();
    router.push("/auth");
  }

  const isCoolingDown = cooldown > 0;
  const resendDisabled = !email || resend.isPending || isCoolingDown;

  return (
    <main className="flex min-h-screen items-center justify-center bg-white text-deep-ocean">
      <div className="mx-auto flex w-full max-w-[402px] flex-col items-center gap-[72px] px-6 py-12 text-center">
        <div className="flex w-full flex-col items-center gap-6">
          <div className="animate-[auth-panel-enter_480ms_cubic-bezier(0.22,1,0.36,1)_both] will-change-transform motion-reduce:animate-none">
            <div className="animate-[auth-mail-float_4.6s_ease-in-out_infinite] will-change-transform motion-reduce:animate-none">
              <MailSentIllustration />
            </div>
          </div>

          <div className="flex w-full flex-col items-center gap-4 text-center text-deep-ocean">
            <h1 className="animate-[auth-panel-enter_460ms_cubic-bezier(0.22,1,0.36,1)_90ms_both] text-[32px] leading-[1.2] font-bold tracking-[0.48px] motion-reduce:animate-none">
              Check your Email
            </h1>

            <p className="animate-[auth-panel-enter_460ms_cubic-bezier(0.22,1,0.36,1)_160ms_both] text-[16px] leading-[1.6] font-light motion-reduce:animate-none">
              ทางเราได้ส่งอีเมลยืนยันไปยัง{" "}
              <span className="font-bold">{email || "อีเมลของคุณ"}</span> แล้ว
              กรุณากดลิงก์ในอีเมลภายใน {LINK_EXPIRES_MIN} นาที
            </p>
          </div>
        </div>

        <div className="flex w-full animate-[auth-panel-enter_480ms_cubic-bezier(0.22,1,0.36,1)_240ms_both] flex-col gap-6 motion-reduce:animate-none">
          <Button
            type="button"
            onClick={handleResend}
            disabled={resendDisabled}
            className={isCoolingDown ? pixelCooldownButtonClass : pixelActionButtonClass}
          >
            {isCoolingDown ? (
              <span className="inline-flex items-center gap-2">
                <span>ส่งอีเมลอีกครั้งได้ใน</span>
                <span className="inline-flex items-center justify-center rounded-[4px] border border-lotus-pink bg-deep-coral px-1 text-[14px] leading-[1.6] font-bold tabular-nums text-blush-dawn">
                  <span
                    key={cooldown}
                    className="inline-block animate-[auth-cooldown-tick_240ms_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none"
                  >
                    {formatCooldown(cooldown)}
                  </span>
                </span>
              </span>
            ) : resend.isPending ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
                <span>กำลังส่ง...</span>
              </span>
            ) : (
              "ส่งอีเมลมาใหม่"
            )}
          </Button>

          <Button
            type="button"
            onClick={handleChangeEmail}
            className={pixelOutlineButtonClass}
          >
            เปลี่ยนอีเมล
          </Button>
        </div>
      </div>
    </main>
  );
}

/**
 * Animated envelope illustration faithfully ported from Figma node 152:927
 * using the 11 exported SVG layers and a seamless 3.2s CSS keyframe cohort.
 */
function MailSentIllustration() {
  return (
    <div
      aria-hidden="true"
      className="relative h-[144px] w-[160px] shrink-0 overflow-hidden bg-white select-none"
    >
      {/* Open flap · blue lining (154:556) */}
      <div
        className="absolute top-[2.34px] left-[6.53px] h-[54.537px] w-[147.615px] animate-[auth-mail-open-flap_3.2s_infinite] will-change-transform motion-reduce:animate-none"
        style={{ transformOrigin: "50% 96.485%" }}
      >
        <Image
          src="/images/auth/mail-open-flap-lining.svg"
          alt=""
          fill
          unoptimized
          className="block max-w-none"
        />
      </div>

      {/* Open flap outline (152:929) */}
      <div
        className="absolute inset-[0_0.7%_61.84%_1.05%] animate-[auth-mail-open-flap_3.2s_infinite] will-change-transform motion-reduce:animate-none"
        style={{ transformOrigin: "50% 100%" }}
      >
        <Image
          src="/images/auth/mail-open-flap-outline.svg"
          alt=""
          fill
          unoptimized
          className="block max-w-none"
        />
      </div>

      {/* Envelope inner back (152:930) */}
      <div className="absolute inset-[39.5%_3.66%_29.02%_4.08%]">
        <Image
          src="/images/auth/mail-inner-back.svg"
          alt=""
          fill
          unoptimized
          className="block max-w-none"
        />
      </div>

      {/* Letter paper fill (152:933) */}
      <div
        className="absolute inset-[5.11%_21.32%_39.41%_21.84%] animate-[auth-mail-letter-rise_3.2s_infinite] will-change-transform motion-reduce:animate-none"
        style={{ transformOrigin: "50% 50%" }}
      >
        <Image
          src="/images/auth/mail-letter-fill.svg"
          alt=""
          fill
          unoptimized
          className="block max-w-none"
        />
      </div>

      {/* Letter paper outline (152:934) */}
      <div
        className="absolute inset-[5.01%_21.23%_39.31%_21.75%] animate-[auth-mail-letter-rise_3.2s_infinite] will-change-transform motion-reduce:animate-none"
        style={{ transformOrigin: "50% 50%" }}
      >
        <Image
          src="/images/auth/mail-letter-outline.svg"
          alt=""
          fill
          unoptimized
          className="block max-w-none"
        />
      </div>

      {/* Pink checkmark on letter (152:936) */}
      <div
        className="absolute inset-[11.33%_29.59%_52.11%_32.92%] animate-[auth-mail-letter-rise_3.2s_infinite] will-change-transform motion-reduce:animate-none"
        style={{ transformOrigin: "50% 50%" }}
      >
        <Image
          src="/images/auth/mail-checkmark.svg"
          alt=""
          fill
          unoptimized
          className="block max-w-none"
        />
      </div>

      {/* Envelope front pocket fill (154:557) — hides inserted letter before rise */}
      <div className="absolute top-[54.39px] left-0 h-[89.311px] w-[159.999px]">
        <Image
          src="/images/auth/mail-pocket-fill.svg"
          alt=""
          fill
          unoptimized
          className="block max-w-none"
        />
      </div>

      {/* Envelope front pocket outline (152:935) */}
      <div className="absolute inset-[37.77%_0_0.21%_0]">
        <Image
          src="/images/auth/mail-pocket-outline.svg"
          alt=""
          fill
          unoptimized
          className="block max-w-none"
        />
      </div>

      {/* Decorative lavender address line (152:932) */}
      <div className="absolute inset-[81.61%_82.93%_16.03%_6.8%]">
        <Image
          src="/images/auth/mail-line-purple.svg"
          alt=""
          fill
          unoptimized
          className="block max-w-none"
        />
      </div>

      {/* Decorative sky-blue address lines (152:931, 152:937) */}
      <div className="absolute inset-[86.68%_68.37%_10.96%_6.8%]">
        <Image
          src="/images/auth/mail-line-blue.svg"
          alt=""
          fill
          unoptimized
          className="block max-w-none"
        />
      </div>
      <div className="absolute inset-[91.75%_68.37%_5.89%_6.8%]">
        <Image
          src="/images/auth/mail-line-blue.svg"
          alt=""
          fill
          unoptimized
          className="block max-w-none"
        />
      </div>

      {/* Closing flap · hinged at envelope opening (154:558) */}
      <div
        className="absolute top-0 left-0 h-[54.956px] w-[160px] animate-[auth-mail-closing-flap_3.2s_infinite] will-change-transform motion-reduce:animate-none motion-reduce:opacity-0"
        style={{ transformOrigin: "50% 100%" }}
      >
        <div className="absolute top-[2.34px] left-[6.53px] h-[54.537px] w-[147.615px]">
          <Image
            src="/images/auth/mail-open-flap-lining.svg"
            alt=""
            fill
            unoptimized
            className="block max-w-none"
          />
        </div>
        <div className="absolute inset-y-0 right-[0.7%] left-[1.05%]">
          <Image
            src="/images/auth/mail-open-flap-outline.svg"
            alt=""
            fill
            unoptimized
            className="block max-w-none"
          />
        </div>
      </div>
    </div>
  );
}
