import Image from "next/image";
import Link from "next/link";
import {
  DEFAULT_IN_DEVELOPMENT_META,
  IN_DEVELOPMENT_PAGE_META,
  type InDevelopmentPageKey,
} from "./const";

const BUTTON_BASE =
  "flex h-14 w-full items-center justify-center gap-2 px-8 py-4 text-[20px] leading-[1.2] font-bold tracking-[0.1px] whitespace-nowrap " +
  "transition-[transform,filter,background-color] duration-150 active:translate-y-0.5 " +
  "focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-white motion-reduce:transition-none";

// Matches Home / Figma Button Style=Filled, Color=Pink: navy 4px outline, 8px sea-anemone bevel
const PRIMARY_BUTTON =
  "bg-lotus-pink text-white hover:brightness-105 " +
  "shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-8px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-8px_0_0_var(--color-lotus-pink-shadow)]";

// Matches Home / Figma Button Style=Outline, Color=Pink: sea-anemone 4px outline, 8px pink bevel
const SECONDARY_BUTTON =
  "bg-white text-lotus-pink hover:bg-blush-dawn " +
  "shadow-[0_4px_0_0_var(--color-lotus-pink-shadow),0_-4px_0_0_var(--color-lotus-pink-shadow),4px_0_0_0_var(--color-lotus-pink-shadow),-4px_0_0_0_var(--color-lotus-pink-shadow),inset_-8px_0_0_0_var(--color-lotus-pink),inset_0_-8px_0_0_var(--color-lotus-pink)]";

export interface InDevelopmentPageProps {
  /** Preconfigured page key from `IN_DEVELOPMENT_PAGE_META`. */
  page?: InDevelopmentPageKey;
  /** Optional custom heading override. */
  title?: string;
  /** Optional custom Thai description override. */
  description?: string;
  /** Optional custom icon asset path override. */
  iconSrc?: string;
  /** Optional back destination URL (defaults to "/"). */
  backHref?: string;
  /** Optional back button label (defaults to "กลับหน้าหลัก"). */
  backLabel?: string;
}

export function InDevelopmentPage({
  page,
  title,
  description,
  iconSrc,
  backHref = "/",
  backLabel = "กลับหน้าหลัก",
}: InDevelopmentPageProps) {
  const preset = page ? IN_DEVELOPMENT_PAGE_META[page] : DEFAULT_IN_DEVELOPMENT_META;
  const resolvedTitle = title ?? preset.title;
  const resolvedDescription = description ?? preset.description;
  const resolvedIconSrc = iconSrc ?? preset.iconSrc;

  return (
    <main className="flex min-h-dvh w-full flex-1 flex-col items-center bg-deep-ocean px-3 pt-12 pb-[152px] max-lg:-mb-28 text-white lg:pt-36 lg:pb-16">
      <h1 className="w-[332px] max-w-full text-center font-display text-[min(56px,13vw)] leading-[1.2] font-bold tracking-[1.68px]">
        {resolvedTitle}
      </h1>

      <p className="mt-[11px] text-center text-[min(28px,6.8vw)] whitespace-nowrap leading-[1.2] font-bold tracking-[0.48px] [text-shadow:0_4px_8px_rgba(0,0,0,0.06),0_0_4px_rgba(0,0,0,0.04)]">
        กำลังพัฒนาหน้านี้
      </p>

      <p className="mt-[19px] text-center text-[min(20px,4.8vw)] whitespace-nowrap leading-[1.2] font-bold tracking-[0.24px] text-dreamy-sky">
        พบกันวันที่ <time dateTime="2026-12-12T09:00:00+07:00">12 ธันวาคม 2026</time>
      </p>

      <div className="mt-[24px] flex w-[354px] max-w-[calc(100%-8px)] flex-col items-center gap-4 rounded-[8px] bg-deep-midnight px-6 py-6 text-center text-white">
        <div className="flex size-14 items-center justify-center rounded-full border-2 border-lotus-pink bg-blush-dawn">
          <Image
            src={resolvedIconSrc}
            alt=""
            width={28}
            height={28}
            unoptimized
            className="block shrink-0"
          />
        </div>
        <p className="text-[16px] leading-[1.6] font-light text-white/90">
          {resolvedDescription}
        </p>
      </div>

      <nav
        aria-label="นำทางออกจากหน้ากำลังพัฒนา"
        className="mt-[38px] flex w-[354px] max-w-[calc(100%-8px)] flex-col gap-4"
      >
        <Link href={backHref} className={`${BUTTON_BASE} ${PRIMARY_BUTTON}`}>
          {backLabel}
        </Link>
      </nav>
    </main>
  );
}
