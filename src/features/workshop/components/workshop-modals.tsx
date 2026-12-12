"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import Image from "next/image";
import {
  MODAL_BACKDROP_CLASS,
  MODAL_VIEWPORT_CLASS,
  MODAL_WINDOW_CLASS,
} from "@/features/qa/components/qa-modals";
import { QaPixelButton } from "@/features/qa/components/pixel-button";
import type { MyWorkshopTicket } from "../types";
import { formatTimeRange } from "../utils";

// The workshop modals share the QA modal shell and icons (same Figma modal component).

interface ModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Figma "Workshop Registration: Modal – Joined" */
export function JoinedWorkshopModal({ open, onOpenChange }: ModalProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className={MODAL_BACKDROP_CLASS} />
        <DialogPrimitive.Viewport className={MODAL_VIEWPORT_CLASS}>
          <DialogPrimitive.Popup className={MODAL_WINDOW_CLASS}>
            <div className="flex w-full items-center justify-between">
              <DialogPrimitive.Title className="font-display text-[32px] leading-[1.2] font-bold tracking-[0.48px] text-white">
                Joined Workshop
              </DialogPrimitive.Title>
              <DialogPrimitive.Close
                aria-label="ปิดหน้าต่าง"
                className="flex size-8 shrink-0 cursor-pointer items-center justify-center transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:rotate-90 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-90 motion-reduce:transition-none"
              >
                <Image
                  src="/images/qa/modal-close.svg"
                  alt=""
                  width={32}
                  height={32}
                  unoptimized
                  className="block shrink-0"
                />
              </DialogPrimitive.Close>
            </div>

            <div className="flex w-full flex-col items-center justify-center gap-6 bg-white p-4">
              <div className="flex flex-col items-center justify-center gap-2 text-center">
                <div className="animate-[qa-icon-pop_420ms_cubic-bezier(0.22,1,0.36,1)_60ms_both] motion-reduce:animate-none">
                  <Image
                    src="/images/qa/circle-check-navy.svg"
                    alt=""
                    width={56}
                    height={56}
                    unoptimized
                    className="block shrink-0"
                  />
                </div>
                <DialogPrimitive.Description className="text-[20px] leading-[1.2] font-bold tracking-[0.1px] text-deep-ocean">
                  ลงทะเบียน Workshop สำเร็จ
                </DialogPrimitive.Description>
              </div>
            </div>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

interface CancelWorkshopModalProps extends ModalProps {
  onConfirmCancel: () => void;
  isPending?: boolean;
  ticket?: MyWorkshopTicket | null;
}

/** Figma "Workshop Registration: Modal – Cancel Workshop" */
export function CancelWorkshopModal({
  open,
  onOpenChange,
  onConfirmCancel,
  isPending = false,
  ticket,
}: CancelWorkshopModalProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className={MODAL_BACKDROP_CLASS} />
        <DialogPrimitive.Viewport className={MODAL_VIEWPORT_CLASS}>
          <DialogPrimitive.Popup className={MODAL_WINDOW_CLASS}>
            <DialogPrimitive.Title className="font-display text-[32px] leading-[1.2] font-bold tracking-[0.48px] text-white">
              Cancel Workshop
            </DialogPrimitive.Title>

            <div className="flex w-full flex-col items-center justify-center gap-6 bg-white p-4">
              <div className="flex flex-col items-center justify-center gap-2 text-center">
                <div className="animate-[qa-icon-wobble_440ms_ease-out_50ms_both] motion-reduce:animate-none">
                  <Image
                    src="/images/qa/triangle-alert.svg"
                    alt=""
                    width={56}
                    height={56}
                    unoptimized
                    className="block shrink-0"
                  />
                </div>
                <DialogPrimitive.Description className="text-[20px] leading-[1.2] font-bold tracking-[0.1px] text-deep-ocean">
                  {/* Plex Thai is wider than Figma's Cloud Soft: wrap between phrases, not mid-word */}
                  <span className="inline-block">แน่ใจหรือว่าจะยกเลิก</span>
                  <span className="inline-block">การลงทะเบียน</span>
                </DialogPrimitive.Description>
                {ticket ? (
                  <p className="text-[14px] leading-[1.5] font-medium text-twilight-indigo">
                    {ticket.workshop.name} (
                    {formatTimeRange(ticket.session.start_at, ticket.session.end_at)})
                  </p>
                ) : null}
              </div>

              <div className="flex w-full items-center justify-center gap-4">
                <QaPixelButton
                  color="white"
                  size="sm"
                  className="flex-1"
                  disabled={isPending}
                  onClick={() => onOpenChange(false)}
                >
                  ไม่ยกเลิก
                </QaPixelButton>
                <QaPixelButton
                  color="pink"
                  size="sm"
                  className="flex-1"
                  disabled={isPending}
                  onClick={onConfirmCancel}
                >
                  {isPending ? "กำลังยกเลิก..." : "ยกเลิก"}
                </QaPixelButton>
              </div>
            </div>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

/** Figma "Workshop Registration: Modal – Cancel" (611:10779) */
export function CancelledWorkshopModal({ open, onOpenChange }: ModalProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className={MODAL_BACKDROP_CLASS} />
        <DialogPrimitive.Viewport className={MODAL_VIEWPORT_CLASS}>
          <DialogPrimitive.Popup className={MODAL_WINDOW_CLASS}>
            <div className="flex w-full items-center justify-between">
              <DialogPrimitive.Title className="font-display text-[32px] leading-[1.2] font-bold tracking-[0.48px] text-white">
                Cancel Workshop
              </DialogPrimitive.Title>
              <DialogPrimitive.Close
                aria-label="ปิดหน้าต่าง"
                className="flex size-8 shrink-0 cursor-pointer items-center justify-center transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:rotate-90 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-90 motion-reduce:transition-none"
              >
                <Image
                  src="/images/qa/modal-close.svg"
                  alt=""
                  width={32}
                  height={32}
                  unoptimized
                  className="block shrink-0"
                />
              </DialogPrimitive.Close>
            </div>

            <div className="flex w-full flex-col items-center justify-center gap-6 bg-white p-4">
              <div className="flex flex-col items-center justify-center gap-2 text-center">
                <div className="animate-[qa-icon-pop_420ms_cubic-bezier(0.22,1,0.36,1)_60ms_both] motion-reduce:animate-none">
                  <Image
                    src="/images/qa/circle-check-navy.svg"
                    alt=""
                    width={56}
                    height={56}
                    unoptimized
                    className="block shrink-0"
                  />
                </div>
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
