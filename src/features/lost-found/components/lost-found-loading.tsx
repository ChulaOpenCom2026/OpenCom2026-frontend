import { Loader2 } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";

export interface LostFoundSpinnerProps {
  label?: string;
  className?: string;
}

/** Smoothly fading-in spinner used for Lost & Found loading states. */
export function LostFoundSpinner({
  label = "กำลังโหลด...",
  className,
}: LostFoundSpinnerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={cn(
        "flex animate-[lost-found-spinner-enter_300ms_cubic-bezier(0.22,1,0.36,1)_120ms_both] flex-col items-center justify-center gap-3 motion-reduce:animate-none",
        className,
      )}
    >
      <Loader2
        aria-hidden="true"
        className="size-9 animate-spin text-dreamy-sky motion-reduce:animate-none"
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}

export interface LostFoundLoadingScreenProps {
  backgroundSrc?: string;
  label?: string;
}

/** Full-screen smooth loading view for `/lost-found` and `/lost-found/[itemId]` routes. */
export function LostFoundLoadingScreen({
  backgroundSrc = "/images/lost-found/detail-bg.png",
  label = "กำลังโหลด...",
}: LostFoundLoadingScreenProps) {
  return (
    <main className="relative flex min-h-dvh w-full flex-1 flex-col items-center justify-center overflow-clip bg-deep-ocean text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      >
        <Image
          src={backgroundSrc}
          alt=""
          fill
          priority
          unoptimized
          className="object-cover object-top"
        />
      </div>

      <div className="relative z-20 flex items-center justify-center px-6">
        <LostFoundSpinner label={label} />
      </div>
    </main>
  );
}
