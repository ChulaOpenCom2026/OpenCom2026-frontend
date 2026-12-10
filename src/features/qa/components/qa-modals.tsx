"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import Image from "next/image";
import { QaPixelButton } from "./pixel-button";

export const MODAL_BACKDROP_CLASS =
  "fixed inset-0 z-50 bg-deep-midnight/60 backdrop-blur-[3px] " +
  "transition-[opacity,backdrop-filter] duration-250 ease-out " +
  "data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 data-[ending-style]:duration-180 " +
  "motion-reduce:transition-none";

export const MODAL_VIEWPORT_CLASS =
  "fixed inset-0 z-50 flex items-center justify-center p-6 pointer-events-none";

export const MODAL_WINDOW_CLASS =
  "pointer-events-auto relative flex w-full max-w-[354px] flex-col gap-2 bg-azure-blue p-3 outline-none " +
  "border-t-4 border-l-4 border-t-morning-blue border-l-morning-blue " +
  "border-b-4 border-r-4 border-b-twilight-indigo border-r-twilight-indigo " +
  "shadow-[0_18px_40px_rgba(20,37,99,0.45)] " +
  "origin-center will-change-[transform,opacity] " +
  "transition-[opacity,transform] duration-280 ease-[cubic-bezier(0.22,1,0.36,1)] " +
  "data-[starting-style]:opacity-0 data-[starting-style]:scale-[0.92] data-[starting-style]:translate-y-3 " +
  "data-[ending-style]:opacity-0 data-[ending-style]:scale-[0.95] data-[ending-style]:translate-y-2 " +
  "data-[ending-style]:duration-180 data-[ending-style]:ease-in " +
  "motion-reduce:transition-none";

export interface JoinedQueueModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function JoinedQueueModal({ open, onOpenChange }: JoinedQueueModalProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className={MODAL_BACKDROP_CLASS} />
        <DialogPrimitive.Viewport className={MODAL_VIEWPORT_CLASS}>
          <DialogPrimitive.Popup className={MODAL_WINDOW_CLASS}>
            <div className="flex w-full items-center justify-between">
              <DialogPrimitive.Title className="font-display text-[32px] font-bold leading-[1.2] tracking-[0.48px] text-white">
                Joined Queue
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
                <DialogPrimitive.Description className="animate-[qa-content-fade-up_280ms_cubic-bezier(0.22,1,0.36,1)_100ms_both] text-[20px] font-bold leading-[1.2] tracking-[0.1px] text-deep-ocean motion-reduce:animate-none">
                  เข้าคิว Q&amp;A สำเร็จ
                </DialogPrimitive.Description>
              </div>
            </div>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export interface CancelQueueModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirmCancel: () => void;
  isPending?: boolean;
}

export function CancelQueueModal({
  open,
  onOpenChange,
  onConfirmCancel,
  isPending = false,
}: CancelQueueModalProps) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop className={MODAL_BACKDROP_CLASS} />
        <DialogPrimitive.Viewport className={MODAL_VIEWPORT_CLASS}>
          <DialogPrimitive.Popup className={MODAL_WINDOW_CLASS}>
            <DialogPrimitive.Title className="font-display text-[32px] font-bold leading-[1.2] tracking-[0.48px] text-white">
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
                <DialogPrimitive.Description className="animate-[qa-content-fade-up_280ms_cubic-bezier(0.22,1,0.36,1)_90ms_both] text-[20px] font-bold leading-[1.2] tracking-[0.1px] text-deep-ocean motion-reduce:animate-none">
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
