import { useId } from "react";
import { cn } from "@/lib/utils";
import { QA_CHECKIN_WINDOW_SECONDS, formatCountdown } from "../types";

export interface QaCountdownRingProps {
  remainingSeconds: number;
  totalSeconds?: number;
  variant: "called" | "skipped";
}

const SIZE = 160;
const STROKE_WIDTH = 8;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function QaCountdownRing({
  remainingSeconds,
  totalSeconds = QA_CHECKIN_WINDOW_SECONDS,
  variant,
}: QaCountdownRingProps) {
  const gradientId = useId();
  const progress = Math.min(1, Math.max(0, remainingSeconds / totalSeconds));
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);

  const isSkipped = variant === "skipped";
  const isUrgent = isSkipped || remainingSeconds <= 30;
  const textGradient = isSkipped
    ? "linear-gradient(-89.52deg, var(--color-lotus-pink) 0.2%, var(--color-lotus-pink-shadow) 50%, var(--color-deep-coral) 99.8%)"
    : "linear-gradient(-89.89deg, var(--color-dreamy-sky) 0%, var(--color-sapphire-blue) 50%, var(--color-deep-midnight) 99.96%)";

  return (
    <div
      className="relative flex size-[160px] shrink-0 items-center justify-center"
      role="timer"
      aria-live="off"
      aria-label={`เหลือเวลาอีก ${formatCountdown(remainingSeconds)}`}
    >
      <svg
        width={SIZE}
        height={SIZE}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        fill="none"
        className="absolute inset-0 -rotate-90"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            {isSkipped ? (
              <>
                <stop offset="0%" stopColor="var(--color-deep-coral)" />
                <stop offset="50%" stopColor="var(--color-lotus-pink-shadow)" />
                <stop offset="100%" stopColor="var(--color-lotus-pink)" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="var(--color-deep-midnight)" />
                <stop offset="50%" stopColor="var(--color-sapphire-blue)" />
                <stop offset="100%" stopColor="var(--color-dreamy-sky)" />
              </>
            )}
          </linearGradient>
        </defs>
        {progress > 0 && (
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            stroke={`url(#${gradientId})`}
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            className="transition-[stroke-dashoffset] duration-700 ease-linear motion-reduce:transition-none"
          />
        )}
      </svg>

      <div className="relative z-10 flex w-[126px] flex-col items-center text-center">
        <p className="text-[14px] font-light leading-[1.6] text-deep-ocean">
          เหลือเวลาอีก
        </p>
        <p
          className={cn(
            "bg-clip-text font-display text-[48px] font-bold leading-[1.2] tracking-[0.96px] text-transparent tabular-nums",
            isUrgent &&
              "animate-[qa-urgent-pulse_1.4s_ease-in-out_infinite] motion-reduce:animate-none"
          )}
          style={{ backgroundImage: textGradient }}
        >
          {formatCountdown(remainingSeconds)}
        </p>
      </div>
    </div>
  );
}
