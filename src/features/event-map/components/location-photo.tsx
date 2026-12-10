"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

type LocationPhotoProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
};

export function LocationPhoto({ src, alt, width, height, className = "w-full" }: LocationPhotoProps) {
  return (
    <Dialog.Root>
      <Dialog.Trigger
        aria-label={`ขยายรูป${alt}`}
        className={cn(
          "block cursor-zoom-in will-change-transform transition-[transform,filter] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:scale-[1.02] hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none",
          className
        )}
      >
        <Image src={src} alt={alt} width={width} height={height} className="h-auto w-full" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Popup className="fixed inset-0 z-[60] bg-deep-ocean/95 text-white backdrop-blur-sm outline-none motion-safe:transition-[opacity,transform] motion-safe:duration-250 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] data-starting-style:scale-[0.96] data-starting-style:opacity-0 data-ending-style:scale-[0.97] data-ending-style:opacity-0">
          <Dialog.Title className="sr-only">{alt}</Dialog.Title>
          <Image src={src} alt={alt} fill sizes="100vw" className="object-contain" />
          <Dialog.Close className="absolute top-[max(1rem,env(safe-area-inset-top))] left-[max(1rem,env(safe-area-inset-left))] flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-deep-midnight px-4 font-bold shadow-[0_4px_12px_rgba(10,20,54,0.35)] transition-[transform,filter] duration-150 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transition-none">
            <ArrowLeft size={18} aria-hidden="true" />
            ย้อนกลับ
          </Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
