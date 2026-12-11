import { cn } from "@/lib/utils";

const AMBIENT_BUBBLES = [
  { left: "14%", top: "24%", size: 10, duration: "7.2s", delay: "-1.2s" },
  { left: "84%", top: "18%", size: 14, duration: "8.6s", delay: "-4.5s" },
  { left: "24%", top: "48%", size: 12, duration: "9.4s", delay: "-2.8s" },
  { left: "76%", top: "44%", size: 8, duration: "6.8s", delay: "-5.1s" },
  { left: "10%", top: "68%", size: 16, duration: "10.2s", delay: "-0.7s" },
  { left: "89%", top: "64%", size: 11, duration: "8.1s", delay: "-6.0s" },
  { left: "52%", top: "76%", size: 9, duration: "7.6s", delay: "-3.4s" },
] as const;

export interface UnderwaterAmbienceProps {
  /** Render the soft sunlit shimmer near the top of the viewport (default: true). */
  showSunbeam?: boolean;
  className?: string;
}

/**
 * Shared underwater ambient layer matching the Home and Event Map pages:
 * soft sunlit surface shimmer plus gentle rising underwater bubbles,
 * with automatic `prefers-reduced-motion` fallbacks.
 */
export function UnderwaterAmbience({
  showSunbeam = true,
  className,
}: UnderwaterAmbienceProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 z-10 overflow-hidden select-none",
        className
      )}
    >
      {showSunbeam ? (
        <div className="absolute top-[-120px] left-1/2 h-[340px] w-[420px] -translate-x-1/2">
          <div className="size-full animate-[landing-sunbeam-shimmer_5.5s_ease-in-out_infinite] rounded-full bg-[radial-gradient(circle,rgba(165,200,248,0.42)_0%,rgba(165,200,248,0)_70%)] motion-reduce:animate-none" />
        </div>
      ) : null}

      <div className="absolute inset-0 overflow-hidden">
        {AMBIENT_BUBBLES.map((bubble, idx) => (
          <span
            key={idx}
            style={{
              left: bubble.left,
              top: bubble.top,
              width: bubble.size,
              height: bubble.size,
              animationDuration: bubble.duration,
              animationDelay: bubble.delay,
            }}
            className="absolute animate-[landing-bubble-rise_8s_ease-in-out_infinite] rounded-full border border-white/35 bg-white/10 shadow-[inset_1px_1px_2px_rgba(255,255,255,0.45)] will-change-transform motion-reduce:hidden"
          />
        ))}
      </div>
    </div>
  );
}
