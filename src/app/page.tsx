import Link from "next/link";
import { EventCountdown } from "@/features/landing/components/event-countdown";

const LANDING_BUTTON_BASE =
  "flex h-14 w-full items-center justify-center gap-2 px-8 py-4 text-[20px] leading-[1.2] font-bold tracking-[0.1px] whitespace-nowrap " +
  "transition-[transform,filter,background-color] duration-150 active:translate-y-0.5 " +
  "focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-white motion-reduce:transition-none";

// Figma Button Style=Filled, Color=Pink: navy 4px outline, 8px sea-anemone bevel
const LANDING_PRIMARY_BUTTON =
  "bg-lotus-pink text-white hover:brightness-105 " +
  "shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-8px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-8px_0_0_var(--color-lotus-pink-shadow)]";

// Figma Button Style=Outline, Color=Pink: sea-anemone 4px outline, 8px pink bevel
const LANDING_SECONDARY_BUTTON =
  "bg-white text-lotus-pink hover:bg-blush-dawn " +
  "shadow-[0_4px_0_0_var(--color-lotus-pink-shadow),0_-4px_0_0_var(--color-lotus-pink-shadow),4px_0_0_0_var(--color-lotus-pink-shadow),-4px_0_0_0_var(--color-lotus-pink-shadow),inset_-8px_0_0_0_var(--color-lotus-pink),inset_0_-8px_0_0_var(--color-lotus-pink)]";

/** Landing page (Figma Wireframe > Landing Page). The background art is still pending from PR. */
export default function Home() {
  return (
    <main className="flex min-h-dvh w-full flex-1 flex-col items-center bg-deep-ocean px-3 pt-7 pb-[152px] -mb-28 text-white">
      <h1 className="w-[332px] max-w-full font-display text-[72px] leading-[1.2] font-bold tracking-[2.88px]">
        <span className="block">OpenCom</span>
        <span className="block">CU 2026</span>
      </h1>

      <p className="mt-[11px] text-center text-[min(32px,7.2vw)] whitespace-nowrap leading-[1.2] font-bold tracking-[0.48px] [text-shadow:0_4px_8px_rgba(0,0,0,0.06),0_0_4px_rgba(0,0,0,0.04)]">
        งานเปิดบ้านวิศวะคอม จุฬาฯ
      </p>

      <p className="mt-[19px] text-center text-[min(24px,5.5vw)] whitespace-nowrap leading-[1.2] font-bold tracking-[0.24px]">
        <time dateTime="2026-12-12T09:00:00+07:00">12 ธันวาคม 2026</time> เวลา 9:00-16:00 น.
      </p>

      <div className="mt-[19px]">
        <EventCountdown />
      </div>

      <nav aria-label="เริ่มต้นใช้งาน" className="mt-[38px] flex w-[354px] max-w-[calc(100%-8px)] flex-col gap-4">
        <Link href="/auth" className={`${LANDING_BUTTON_BASE} ${LANDING_PRIMARY_BUTTON}`}>
          ลงทะเบียนเข้าร่วมงาน
        </Link>
        {/* No schedule page in Figma yet; the workshop time slots are the closest thing */}
        <Link href="/workshops" className={`${LANDING_BUTTON_BASE} ${LANDING_SECONDARY_BUTTON}`}>
          ดูกำหนดการ
        </Link>
      </nav>
    </main>
  );
}
