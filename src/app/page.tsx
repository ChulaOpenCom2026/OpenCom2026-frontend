import Image from "next/image";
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

/** Landing page (Figma Landing Page 491:2096). */
export default function Home() {
  return (
    <main className="relative -mb-28 flex min-h-[max(100dvh,1204px)] w-full flex-1 flex-col items-center overflow-hidden bg-deep-ocean text-white">
      <Image
        src="/images/landing/background.png"
        alt=""
        fill
        priority
        unoptimized
        className="pointer-events-none object-cover object-top select-none"
      />

      {/* Underwater seafloor waves (Figma Landing Page > 501:911 & 501:913) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden select-none sm:scale-x-[1.55] md:scale-x-[1.95] lg:scale-x-[2.4] xl:scale-x-[2.9]"
      >
        <div className="absolute bottom-[-191px] left-[calc(50%-9.25px)] flex h-[1042.905px] w-[1045.502px] -translate-x-1/2 items-center justify-center">
          <div className="flex-none -rotate-[48.5deg]">
            <div className="relative h-[754.785px] w-[724.703px]">
              <Image
                src="/images/landing/ocean-border-1.png"
                alt=""
                fill
                priority
                unoptimized
                className="pointer-events-none object-cover"
              />
            </div>
          </div>
        </div>
        <div className="absolute bottom-[-212px] left-[calc(50%-9.53px)] flex h-[951.341px] w-[966.94px] -translate-x-1/2 items-center justify-center">
          <div className="flex-none -rotate-[143.63deg]">
            <div className="relative h-[649.219px] w-[722.739px]">
              <Image
                src="/images/landing/ocean-border-2.png"
                alt=""
                fill
                priority
                unoptimized
                className="pointer-events-none object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="relative z-20 flex w-full max-w-[402px] flex-col items-center pt-[84px] pb-[152px]">
        {/* Decorative silhouette fish above the logo (Figma Landing Page > 501:907) */}
        <div aria-hidden="true" className="pointer-events-none select-none">
          <Image
            src="/images/landing/fish-small.png"
            alt=""
            width={39}
            height={24}
            priority
            unoptimized
            className="absolute top-[39px] left-[calc(50%+28px)] h-[24px] w-[39px] object-cover"
          />
          <Image
            src="/images/landing/fish-large.png"
            alt=""
            width={54}
            height={30}
            priority
            unoptimized
            className="absolute top-[39px] left-[calc(50%+107px)] h-[30px] w-[54px] object-cover"
          />
        </div>

        <div className="flex w-full flex-col items-center gap-12">
          <header className="flex w-full flex-col items-center gap-4 px-4">
            <h1 className="relative aspect-[370/112] w-full overflow-hidden select-none">
              <span className="sr-only">OpenCom CU 2026</span>
              <Image
                src="/images/landing/opencom-logo.png"
                alt=""
                width={806}
                height={357}
                priority
                unoptimized
                className="pointer-events-none absolute top-[-22.19%] left-0 h-[146.32%] w-full max-w-none"
              />
            </h1>

            <div className="flex w-full flex-col items-center gap-2 text-center">
              <p className="text-[min(24px,6vw)] leading-[1.2] font-bold tracking-[0.24px] whitespace-nowrap [text-shadow:0_4px_8px_rgba(0,0,0,0.06),0_0_4px_rgba(0,0,0,0.04)]">
                งานเปิดบ้านวิศวะคอม จุฬาฯ
              </p>
              <p className="text-[min(20px,5vw)] leading-[1.2] font-bold tracking-[0.1px] whitespace-nowrap">
                <time dateTime="2026-12-12T09:00:00+07:00">12 ธันวาคม 2026</time> เวลา 9:00-16:00 น.
              </p>
            </div>
          </header>

          <EventCountdown />

          <nav
            aria-label="เริ่มต้นใช้งาน"
            className="flex w-[354px] max-w-[calc(100%-32px)] flex-col gap-4"
          >
            <Link href="/auth" className={`${LANDING_BUTTON_BASE} ${LANDING_PRIMARY_BUTTON}`}>
              ลงทะเบียนเข้าร่วมงาน
            </Link>
            {/* No schedule page in Figma yet; the workshop time slots are the closest thing */}
            <Link href="/workshops" className={`${LANDING_BUTTON_BASE} ${LANDING_SECONDARY_BUTTON}`}>
              ดูกำหนดการ
            </Link>
          </nav>
        </div>
      </div>
    </main>
  );
}
