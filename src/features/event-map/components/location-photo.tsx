"use client";

import { Dialog } from "@base-ui/react/dialog";
import { ArrowLeft } from "lucide-react";
import Image from "next/image";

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
        className={`block cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-4 ${className}`}
      >
        <Image src={src} alt={alt} width={width} height={height} className="h-auto w-full" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Popup className="fixed inset-0 z-[60] bg-deep-ocean text-white outline-none motion-safe:transition-opacity motion-safe:duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0">
          <Dialog.Title className="sr-only">{alt}</Dialog.Title>
          <Image src={src} alt={alt} fill sizes="100vw" className="object-contain" />
          <Dialog.Close className="absolute top-[max(1rem,env(safe-area-inset-top))] left-[max(1rem,env(safe-area-inset-left))] flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-deep-midnight px-4 font-bold focus-visible:outline-2">
            <ArrowLeft size={18} aria-hidden="true" />
            ย้อนกลับ
          </Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
