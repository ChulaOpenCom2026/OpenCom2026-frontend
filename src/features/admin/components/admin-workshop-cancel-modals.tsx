"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import Image from "next/image";
import {
  MODAL_BACKDROP_CLASS,
  MODAL_VIEWPORT_CLASS,
  MODAL_WINDOW_CLASS,
} from "@/features/qa/components/qa-modals";
import { cn } from "@/lib/utils";
import type { AdminWorkshopCancelReason } from "../api/admin-monitor.api";

export const ADMIN_CANCEL_REASONS: readonly AdminWorkshopCancelReason[] = [
  "สละสิทธิ์",
  "สแกนผิดห้อง",
] as const;

export interface AdminCancelWorkshopConfirmModalProps {
  open: boolean;
  registrantName: string;
  selectedReason: AdminWorkshopCancelReason;
  onSelectReason: (reason: AdminWorkshopCancelReason) => void;
  onConfirm: () => void;
  onClose: () => void;
  isSubmitting?: boolean;
  errorMessage?: string | null;
}

/**
 * Confirmation modal matching Figma `[ADMIN] Cancel Workshop: Modal – Confirm Cancel Workshop` (826:11853).
 */
export function AdminCancelWorkshopConfirmModal({
  open,
  registrantName,
  selectedReason,
  onSelectReason,
  onConfirm,
  onClose,
  isSubmitting = false,
  errorMessage = null,
}: AdminCancelWorkshopConfirmModalProps) {
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isSubmitting) {
          onClose();
        }
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className={MODAL_BACKDROP_CLASS} />
        <DialogPrimitive.Viewport className={MODAL_VIEWPORT_CLASS}>
          <DialogPrimitive.Popup className={MODAL_WINDOW_CLASS}>
            <div className="flex w-full items-center justify-between px-1">
              <DialogPrimitive.Title className="font-sans text-[32px] leading-[1.2] font-bold tracking-[0.48px] text-white">
                Cancel Workshop
              </DialogPrimitive.Title>
            </div>

            <div className="flex w-full flex-col items-center justify-center gap-6 bg-white p-4">
              <div className="flex w-full flex-col items-center gap-3">
                <div className="flex flex-col items-center justify-center gap-2 text-center">
                  <Image
                    src="/images/qa/triangle-alert.svg"
                    alt=""
                    width={56}
                    height={56}
                    unoptimized
                    loading="eager"
                    decoding="sync"
                    className="block size-[56px] shrink-0"
                  />
                  <DialogPrimitive.Description className="text-[20px] leading-[1.2] font-bold tracking-[0.1px] text-deep-ocean">
                    <span>ยกเลิกสิทธิ์ของ </span>
                    <span className="text-sapphire-blue">{registrantName}</span>
                    <span>?</span>
                  </DialogPrimitive.Description>
                </div>

                <div className="flex w-full flex-col items-start gap-2">
                  <p className="text-[16px] leading-[1.6] font-bold text-deep-ocean">
                    เหตุผล
                  </p>
                  <div
                    role="radiogroup"
                    aria-label="เหตุผลในการยกเลิกสิทธิ์"
                    className="flex w-full flex-wrap items-start gap-6"
                  >
                    {ADMIN_CANCEL_REASONS.map((reason) => {
                      const isSelected = selectedReason === reason;
                      return (
                        <button
                          key={reason}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          disabled={isSubmitting}
                          onClick={() => onSelectReason(reason)}
                          className={cn(
                            "flex h-[38px] cursor-pointer items-center justify-center px-4 py-2 text-[14px] leading-[1.6] font-bold transition-[transform,filter,background-color,color] duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lotus-pink disabled:cursor-not-allowed disabled:opacity-60",
                            isSelected
                              ? "bg-azure-blue text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean)]"
                              : "bg-white text-twilight-indigo shadow-[0_4px_0_0_var(--color-twilight-indigo),0_-4px_0_0_var(--color-twilight-indigo),4px_0_0_0_var(--color-twilight-indigo),-4px_0_0_0_var(--color-twilight-indigo)] hover:bg-blush-dawn/40",
                          )}
                        >
                          {reason}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {errorMessage ? (
                  <p
                    role="alert"
                    className="w-full rounded-[4px] border border-lotus-pink bg-blush-dawn px-3 py-2 text-center text-[13px] leading-[1.5] font-bold text-deep-coral"
                  >
                    {errorMessage}
                  </p>
                ) : null}
              </div>

              <div className="flex w-full items-center justify-center gap-4">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={onClose}
                  className="flex h-[40px] flex-1 cursor-pointer items-center justify-center bg-white px-4 py-2 text-[14px] leading-[1.6] font-bold text-deep-ocean shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-dreamy-sky),inset_0_-4px_0_0_var(--color-dreamy-sky)] transition-[transform,filter] duration-150 hover:brightness-95 active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  ไม่ยกเลิก
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={onConfirm}
                  className="flex h-[40px] flex-1 cursor-pointer items-center justify-center bg-lotus-pink px-4 py-2 text-[14px] leading-[1.6] font-bold text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-sea-anemone),inset_0_-4px_0_0_var(--color-sea-anemone)] transition-[transform,filter] duration-150 hover:brightness-105 active:translate-y-[1px] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? "กำลังยกเลิก..." : "ยกเลิก"}
                </button>
              </div>
            </div>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export interface AdminCancelWorkshopSuccessModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Success modal matching Figma `[ADMIN] Cancel Workshop: Modal – Cancel Success` (826:11903).
 */
export function AdminCancelWorkshopSuccessModal({
  open,
  onClose,
}: AdminCancelWorkshopSuccessModalProps) {
  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          onClose();
        }
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className={MODAL_BACKDROP_CLASS} />
        <DialogPrimitive.Viewport className={MODAL_VIEWPORT_CLASS}>
          <DialogPrimitive.Popup className={MODAL_WINDOW_CLASS}>
            <div className="flex w-full items-center justify-between px-1">
              <DialogPrimitive.Title className="font-sans text-[32px] leading-[1.2] font-bold tracking-[0.48px] text-white">
                Canceled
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

            <div className="flex w-full flex-col items-center justify-center bg-white p-4">
              <div className="flex flex-col items-center justify-center gap-2 py-2 text-center">
                <Image
                  src="/images/qa/circle-check-navy.svg"
                  alt=""
                  width={56}
                  height={56}
                  unoptimized
                  loading="eager"
                  decoding="sync"
                  className="block size-[56px] shrink-0"
                />
                <DialogPrimitive.Description className="text-[20px] leading-[1.2] font-bold tracking-[0.1px] text-deep-ocean">
                  ยกเลิกลงทะเบียน Workshop สำเร็จ
                </DialogPrimitive.Description>
              </div>
            </div>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
