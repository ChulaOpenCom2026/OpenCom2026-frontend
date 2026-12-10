"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import Image from "next/image";
import { QaPixelButton } from "@/features/qa/components/pixel-button";
import {
  MODAL_BACKDROP_CLASS,
  MODAL_VIEWPORT_CLASS,
  MODAL_WINDOW_CLASS,
} from "@/features/qa/components/qa-modals";

export interface CancelQaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmCancel: () => void;
  isPending?: boolean;
}

/** Figma "[USER] Q&A: Modal – Cancel queue" (611:13599) */
export function CancelQaDialog({
  open,
  onOpenChange,
  onConfirmCancel,
  isPending = false,
}: CancelQaDialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className={MODAL_BACKDROP_CLASS} />
        <DialogPrimitive.Viewport className={MODAL_VIEWPORT_CLASS}>
          <DialogPrimitive.Popup className={MODAL_WINDOW_CLASS}>
            <DialogPrimitive.Title className="font-display text-[32px] leading-[1.2] font-bold tracking-[0.48px] text-white">
              Cancel Queue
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
                    loading="eager"
                    decoding="sync"
                    className="block shrink-0"
                  />
                </div>
                <DialogPrimitive.Description className="animate-[qa-content-fade-up_280ms_cubic-bezier(0.22,1,0.36,1)_90ms_both] text-[20px] leading-[1.2] font-bold tracking-[0.1px] text-deep-ocean motion-reduce:animate-none">
                  แน่ใจหรือว่าจะยกเลิกคิว
                </DialogPrimitive.Description>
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
                  {isPending ? "กำลังยกเลิก..." : "ยกเลิกคิว"}
                </QaPixelButton>
              </div>
            </div>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export interface CancelQaSuccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Figma "[USER] Q&A: Modal – Cancel Success" (611:13619) */
export function CancelQaSuccessDialog({
  open,
  onOpenChange,
}: CancelQaSuccessDialogProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className={MODAL_BACKDROP_CLASS} />
        <DialogPrimitive.Viewport className={MODAL_VIEWPORT_CLASS}>
          <DialogPrimitive.Popup className={MODAL_WINDOW_CLASS}>
            <div className="flex w-full items-center justify-between">
              <DialogPrimitive.Title className="font-display text-[32px] leading-[1.2] font-bold tracking-[0.48px] text-white">
                Cancel Success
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
                    loading="eager"
                    decoding="sync"
                    className="block shrink-0"
                  />
                </div>
                <DialogPrimitive.Description className="animate-[qa-content-fade-up_280ms_cubic-bezier(0.22,1,0.36,1)_100ms_both] text-[20px] leading-[1.2] font-bold tracking-[0.1px] text-deep-ocean motion-reduce:animate-none">
                  ยกเลิกคิว Q&amp;A สำเร็จ
                </DialogPrimitive.Description>
              </div>
            </div>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
