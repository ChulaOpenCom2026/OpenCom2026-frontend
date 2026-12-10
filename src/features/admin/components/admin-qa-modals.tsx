"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import Image from "next/image";
import {
  MODAL_BACKDROP_CLASS,
  MODAL_VIEWPORT_CLASS,
  MODAL_WINDOW_CLASS,
} from "@/features/qa/components/qa-modals";
import { formatQueueNumber } from "@/features/qa/types";

export type AdminQaModalKind = "joined" | "skipped" | "finish";

const MODAL_CONTENT: Record<
  AdminQaModalKind,
  { title: string; message: string }
> = {
  joined: {
    title: "Joined",
    message: "เข้า Q&A แล้ว",
  },
  skipped: {
    title: "Skipped",
    message: "ข้ามสำเร็จ",
  },
  finish: {
    title: "Finish",
    message: "Q&A เสร็จเรียบร้อยแล้ว",
  },
};

export interface AdminQaResultModalProps {
  kind: AdminQaModalKind | null;
  queueNo: number | null;
  onClose: () => void;
}

/**
 * Action confirmation modals matching Figma:
 * - [ADMIN] Q&A: Modal – Joined (777:7584)
 * - [ADMIN] Q&A: Modal – Skipped (777:7625)
 * - [ADMIN] Q&A: Modal – Finish (777:7637)
 */
export function AdminQaResultModal({
  kind,
  queueNo,
  onClose,
}: AdminQaResultModalProps) {
  const open = kind !== null && queueNo !== null;
  const content = kind ? MODAL_CONTENT[kind] : MODAL_CONTENT.joined;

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
              <DialogPrimitive.Title className="font-sans text-[32px] font-bold leading-[1.2] tracking-[0.48px] text-white">
                {content.title}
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

            <div className="flex w-full flex-col items-center justify-center bg-white p-4">
              <div className="flex flex-col items-center justify-center gap-2 py-2 text-center">
                <p className="animate-[qa-number-pop_360ms_cubic-bezier(0.22,1,0.36,1)_both] font-display text-[48px] font-bold leading-[1.2] tracking-[0.96px] text-lotus-pink tabular-nums motion-reduce:animate-none">
                  {queueNo !== null ? formatQueueNumber(queueNo) : "---"}
                </p>
                <DialogPrimitive.Description className="animate-[qa-content-fade-up_260ms_cubic-bezier(0.22,1,0.36,1)_60ms_both] text-[24px] font-bold leading-[1.2] tracking-[0.24px] text-deep-ocean motion-reduce:animate-none">
                  {content.message}
                </DialogPrimitive.Description>
              </div>
            </div>
          </DialogPrimitive.Popup>
        </DialogPrimitive.Viewport>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
