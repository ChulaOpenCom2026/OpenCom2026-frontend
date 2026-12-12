"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, QrCode, RefreshCw } from "lucide-react";
import Image from "next/image";
import { QRCodeSVG } from "qrcode.react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  MODAL_BACKDROP_CLASS,
  MODAL_VIEWPORT_CLASS,
  MODAL_WINDOW_CLASS,
} from "@/features/qa/components/qa-modals";
import { formatTime, formatTimeRange } from "@/features/workshop/utils";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  getAdminWorkshopCheckinQrToken,
  type WorkshopSessionCheckinQrToken,
} from "../api/admin-monitor.api";
import {
  ADMIN_WORKSHOP_METRICS_KEY,
  adminSessionRegistrantsKey,
} from "../hooks/use-admin-monitor";

/** Buffer past `expires_at` before re-requesting a rotated QR token. */
const ROTATION_BUFFER_MS = 1_000;
/** Default expected validity window (5 minutes) used as fallback for the progress bar. */
const DEFAULT_TOKEN_WINDOW_MS = 5 * 60 * 1_000;
/** Minimum backoff if the server returns an already-expired timestamp (clock skew guard). */
const CLOCK_SKEW_RETRY_DELAY_MS = 3_000;
const MAX_CONSECUTIVE_STALE_ROTATIONS = 3;

export interface AdminCheckinQrSessionTarget {
  sessionId: string;
  roomCode: string;
  workshopTitle: string;
  startAt: string;
  endAt: string;
}

export interface AdminWorkshopCheckinQrModalProps {
  session: AdminCheckinQrSessionTarget | null;
  onClose: () => void;
  /** Optional override for `?preview=mock` mode. */
  fetchToken?: (sessionId: string) => Promise<WorkshopSessionCheckinQrToken>;
}

function formatCountdown(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function getQrFetchErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 401 || error.status === 403) {
      return "ไม่มีสิทธิ์เข้าถึง กรุณาเข้าสู่ระบบด้วยบัญชีผู้ดูแลระบบอีกครั้ง";
    }
    if (error.status === 404) {
      return "ไม่พบรอบ Workshop นี้ในระบบ";
    }
    if (error.message) {
      return error.message;
    }
  }
  return "ไม่สามารถสร้าง Check-in QR Code ได้ กรุณาลองใหม่อีกครั้ง";
}

interface CheckinQrModalBodyProps {
  session: AdminCheckinQrSessionTarget;
  fetchToken: (sessionId: string) => Promise<WorkshopSessionCheckinQrToken>;
}

function CheckinQrModalBody({ session, fetchToken }: CheckinQrModalBodyProps) {
  const [tokenData, setTokenData] = useState<WorkshopSessionCheckinQrToken | null>(null);
  const [windowDurationMs, setWindowDurationMs] = useState<number>(DEFAULT_TOKEN_WINDOW_MS);
  const [remainingMs, setRemainingMs] = useState<number>(0);
  const [isInitialLoading, setIsInitialLoading] = useState<boolean>(true);
  const [isRotating, setIsRotating] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isMountedRef = useRef(true);
  const inFlightRef = useRef(false);
  const requestSeqRef = useRef(0);
  const staleCountRef = useRef(0);

  const loadToken = useCallback(
    async (mode: "initial" | "rotate") => {
      if (inFlightRef.current) return;
      inFlightRef.current = true;
      const seq = ++requestSeqRef.current;

      if (mode === "initial") {
        setIsInitialLoading(true);
      } else {
        setIsRotating(true);
      }
      setErrorMessage(null);

      try {
        const result = await fetchToken(session.sessionId);
        if (!isMountedRef.current || seq !== requestSeqRef.current) {
          return;
        }

        const nowMs = Date.now();
        const expiresAtMs = Date.parse(result.expires_at);
        const remaining = Number.isNaN(expiresAtMs) ? 0 : Math.max(0, expiresAtMs - nowMs);

        if (remaining === 0) {
          staleCountRef.current += 1;
        } else {
          staleCountRef.current = 0;
        }

        setTokenData(result);
        setRemainingMs(remaining);
        setWindowDurationMs(Math.max(remaining, DEFAULT_TOKEN_WINDOW_MS));
      } catch (error) {
        if (!isMountedRef.current || seq !== requestSeqRef.current) {
          return;
        }
        setErrorMessage(getQrFetchErrorMessage(error));
      } finally {
        inFlightRef.current = false;
        if (isMountedRef.current && seq === requestSeqRef.current) {
          setIsInitialLoading(false);
          setIsRotating(false);
        }
      }
    },
    [fetchToken, session.sessionId],
  );

  // Initial load on mount
  useEffect(() => {
    isMountedRef.current = true;
    const initTimer = window.setTimeout(() => {
      void loadToken("initial");
    }, 0);

    return () => {
      isMountedRef.current = false;
      window.clearTimeout(initTimer);
    };
  }, [loadToken]);

  // Countdown tick + auto-rotation once expires_at + 1s buffer passes
  useEffect(() => {
    if (!tokenData) return;

    const expiresAtMs = Date.parse(tokenData.expires_at);
    if (Number.isNaN(expiresAtMs)) return;

    const tickInterval = window.setInterval(() => {
      setRemainingMs(Math.max(0, expiresAtMs - Date.now()));
    }, 250);

    let rotationTimeout: number | undefined;
    if (staleCountRef.current < MAX_CONSECUTIVE_STALE_ROTATIONS) {
      const msUntilRotate = expiresAtMs - Date.now() + ROTATION_BUFFER_MS;
      const delayMs = msUntilRotate > 0 ? msUntilRotate : CLOCK_SKEW_RETRY_DELAY_MS;
      rotationTimeout = window.setTimeout(() => {
        void loadToken("rotate");
      }, delayMs);
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState !== "visible") return;
      const nowMs = Date.now();
      setRemainingMs(Math.max(0, expiresAtMs - nowMs));
      if (nowMs >= expiresAtMs + ROTATION_BUFFER_MS) {
        void loadToken("rotate");
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.clearInterval(tickInterval);
      if (rotationTimeout !== undefined) {
        window.clearTimeout(rotationTimeout);
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [tokenData, loadToken]);

  const progressPercent =
    windowDurationMs > 0 ? Math.min(100, Math.max(0, (remainingMs / windowDurationMs) * 100)) : 0;
  const isUrgent = tokenData !== null && remainingMs <= 30_000;

  return (
    <div className="flex w-full flex-col items-center gap-4 bg-white p-5 text-center">
      {/* Session Header */}
      <div className="flex w-full flex-col items-center gap-1">
        <span className="inline-flex items-center gap-1.5 rounded-[4px] bg-deep-ocean px-2.5 py-0.5 text-[12px] font-bold tracking-[0.2px] text-dreamy-sky">
          <QrCode className="size-3.5 shrink-0" aria-hidden />
          เช็กอินเข้าห้อง (รีเฟรชอัตโนมัติทุก 5 นาที)
        </span>
        <DialogPrimitive.Description className="mt-1 text-[20px] leading-[1.25] font-bold text-deep-ocean">
          {[session.roomCode, session.workshopTitle].filter(Boolean).join(" ")}
        </DialogPrimitive.Description>
        <p className="text-[15px] leading-[1.5] font-bold text-sapphire-blue tabular-nums">
          รอบ {formatTimeRange(session.startAt, session.endAt)} น.
        </p>
      </div>

      {/* QR Display Area */}
      <div className="relative flex aspect-square w-full max-w-[280px] items-center justify-center rounded-[8px] border-2 border-deep-ocean/15 bg-white p-3 shadow-inner">
        {isInitialLoading && !tokenData ? (
          <div className="flex flex-col items-center gap-3 text-twilight-indigo">
            <Loader2 className="size-10 animate-spin text-azure-blue" aria-hidden />
            <p className="text-[14px] font-bold">กำลังสร้าง Check-in QR...</p>
          </div>
        ) : errorMessage && !tokenData ? (
          <div className="flex flex-col items-center gap-3 px-3">
            <Image
              src="/images/qa/triangle-alert.svg"
              alt=""
              width={48}
              height={48}
              unoptimized
              className="block size-12 shrink-0"
            />
            <p role="alert" className="text-[14px] leading-[1.5] font-bold text-deep-coral">
              {errorMessage}
            </p>
            <button
              type="button"
              onClick={() => {
                staleCountRef.current = 0;
                void loadToken("initial");
              }}
              className="inline-flex h-[40px] cursor-pointer items-center justify-center gap-2 bg-azure-blue px-4 text-[14px] font-bold text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean)] transition hover:brightness-110"
            >
              <RefreshCw className="size-4" aria-hidden />
              ลองใหม่
            </button>
          </div>
        ) : tokenData ? (
          <>
            <QRCodeSVG
              value={tokenData.checkin_url}
              size={256}
              level="M"
              bgColor="#ffffff"
              fgColor="#1b2f5e"
              marginSize={1}
              className={cn(
                "h-auto w-full transition-opacity duration-200",
                isRotating ? "opacity-45" : "opacity-100",
              )}
            />
            {isRotating ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 rounded-[6px] bg-white/75 backdrop-blur-[1px]">
                <Loader2 className="size-9 animate-spin text-azure-blue" aria-hidden />
                <span className="text-[13px] font-bold text-deep-ocean">กำลังอัปเดต QR ใหม่...</span>
              </div>
            ) : null}
          </>
        ) : null}
      </div>

      {/* Live Countdown + Progress Bar */}
      {tokenData ? (
        <div className="flex w-full max-w-[280px] flex-col gap-2">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[13px] font-bold text-twilight-indigo">
              {isRotating ? "กำลังเปลี่ยน QR ใหม่..." : "QR นี้หมดอายุใน"}
            </span>
            <span
              aria-live="off"
              className={cn(
                "font-mono text-[24px] leading-none font-bold tabular-nums transition-colors",
                isUrgent ? "text-deep-coral" : "text-deep-ocean",
              )}
            >
              {formatCountdown(remainingMs)}
            </span>
          </div>

          <div
            aria-hidden="true"
            className="h-2 w-full overflow-hidden rounded-full bg-dreamy-sky/35"
          >
            <div
              className={cn(
                "h-full transition-[width,background-color] duration-250 ease-linear",
                isUrgent ? "bg-deep-coral" : "bg-azure-blue",
              )}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <p className="text-[12px] leading-[1.4] font-light text-twilight-indigo tabular-nums">
            ใช้ได้ถึงเวลา {formatTime(tokenData.expires_at)} น. · ระบบจะสร้าง QR ใหม่อัตโนมัติเมื่อครบเวลา
          </p>

          {remainingMs === 0 && !isRotating && !errorMessage ? (
            <button
              type="button"
              onClick={() => {
                staleCountRef.current = 0;
                void loadToken("rotate");
              }}
              className="mt-1 inline-flex h-[34px] cursor-pointer items-center justify-center gap-1.5 self-center bg-azure-blue px-3.5 text-[13px] font-bold text-white shadow-[0_3px_0_0_var(--color-deep-ocean),0_-3px_0_0_var(--color-deep-ocean),3px_0_0_0_var(--color-deep-ocean),-3px_0_0_0_var(--color-deep-ocean)] transition hover:brightness-110"
            >
              <RefreshCw className="size-3.5" aria-hidden />
              รีเฟรช QR ตอนนี้
            </button>
          ) : null}
        </div>
      ) : null}

      {/* Inline error when rotation fails while keeping previous QR visible */}
      {errorMessage && tokenData ? (
        <div
          role="alert"
          className="flex w-full flex-col items-center gap-2 rounded-[6px] border border-lotus-pink bg-blush-dawn px-3 py-2 text-[13px] font-bold text-deep-coral"
        >
          <p>{errorMessage}</p>
          <button
            type="button"
            disabled={isRotating}
            onClick={() => {
              staleCountRef.current = 0;
              void loadToken("rotate");
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded bg-deep-coral px-3 py-1 text-[12px] font-bold text-white hover:brightness-110 disabled:opacity-60"
          >
            <RefreshCw className="size-3.5" aria-hidden />
            รีเฟรช QR
          </button>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Admin Check-in QR Code overlay modal with live 5-minute countdown and automatic rotation.
 * Separate from Workshop Registration QR codes.
 */
export function AdminWorkshopCheckinQrModal({
  session,
  onClose,
  fetchToken,
}: AdminWorkshopCheckinQrModalProps) {
  const queryClient = useQueryClient();

  const handleClose = () => {
    if (session && !fetchToken) {
      void queryClient.invalidateQueries({ queryKey: ADMIN_WORKSHOP_METRICS_KEY });
      void queryClient.invalidateQueries({
        queryKey: adminSessionRegistrantsKey(session.sessionId),
      });
    }
    onClose();
  };

  return (
    <DialogPrimitive.Root
      open={session !== null}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          handleClose();
        }
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className={MODAL_BACKDROP_CLASS} />
        <DialogPrimitive.Viewport className={MODAL_VIEWPORT_CLASS}>
          <DialogPrimitive.Popup
            className={cn(MODAL_WINDOW_CLASS, "max-w-[440px]")}
          >
            <div className="flex w-full items-center justify-between px-1">
              <DialogPrimitive.Title className="font-display text-[28px] leading-[1.2] font-bold tracking-[0.42px] text-white sm:text-[32px]">
                Check-in QR
              </DialogPrimitive.Title>
              <DialogPrimitive.Close
                aria-label="ปิดหน้าต่าง"
                className="flex size-8 shrink-0 cursor-pointer items-center justify-center transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:rotate-90 hover:opacity-85 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none"
              >
                <Image
                  src="/images/qa/modal-close.svg"
                  alt=""
                  width={32}
                  height={32}
                  unoptimized
                  loading="eager"
                  decoding="sync"
                  className="block size-8 shrink-0"
                />
              </DialogPrimitive.Close>
            </div>

            {session ? (
              <CheckinQrModalBody
                key={session.sessionId}
                session={session}
                fetchToken={fetchToken ?? getAdminWorkshopCheckinQrToken}
              />
            ) : null}
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
