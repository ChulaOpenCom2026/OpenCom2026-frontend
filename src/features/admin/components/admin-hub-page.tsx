"use client";

import Image from "next/image";
import Link from "next/link";
import { UnderwaterAmbience } from "@/components/layout/underwater-ambience";
import { UserAvatarMenu } from "@/components/layout/user-avatar-menu";
import { useCurrentUser } from "@/features/auth/hooks/use-auth";
import { cn } from "@/lib/utils";

// Figma authors these horizontal tickets vertically (272x588) and rotates -90deg + flips vertically.
// Applying the same transform to the notched stub images and tear line keeps seams 1:1 with Figma.
const ROTATED =
  "absolute top-1/2 left-1/2 block max-w-none -translate-x-1/2 -translate-y-1/2 -rotate-90 -scale-y-100";

type AdminFeatureButtonColor = "blue" | "pink";

interface AdminFeatureTitleLine {
  text: string;
  sizeClass: string;
}

interface AdminFeatureCardItem {
  id: string;
  href: string;
  ariaLabel: string;
  titleLines: readonly AdminFeatureTitleLine[];
  mascotSrc: string;
  buttonColor: AdminFeatureButtonColor;
}

const ADMIN_FEATURE_CARDS: readonly AdminFeatureCardItem[] = [
  {
    id: "qa",
    href: "/admin/qa",
    ariaLabel: "ไปที่หน้าจัดการคิว Q&A Session",
    titleLines: [
      { text: "Q&A", sizeClass: "text-[48px] tracking-[0.96px]" },
      { text: "Session", sizeClass: "text-[40px] tracking-[0.6px]" },
    ],
    mascotSrc: "/images/workshop/mascot-jellyfish.png",
    buttonColor: "blue",
  },
  {
    id: "lost-found",
    href: "/admin/lost-found",
    ariaLabel: "ไปที่หน้าจัดการ Lost & Found",
    titleLines: [
      { text: "Lost&", sizeClass: "text-[48px] tracking-[0.96px]" },
      { text: "Found", sizeClass: "text-[48px] tracking-[0.96px]" },
    ],
    mascotSrc: "/images/admin/hub/mascot-octopus.png",
    buttonColor: "pink",
  },
  {
    id: "dashboard",
    href: "/admin/dashboard",
    ariaLabel: "ไปที่หน้า Admin Dashboard",
    titleLines: [
      { text: "Dashboard", sizeClass: "text-[40px] tracking-[0.6px]" },
    ],
    mascotSrc: "/images/workshop/mascot-turtle.png",
    buttonColor: "pink",
  },
  {
    id: "workshop",
    href: "/admin/workshop",
    ariaLabel: "ไปที่หน้ายกเลิกสิทธิ์ Workshop",
    titleLines: [
      { text: "Workshop", sizeClass: "text-[40px] tracking-[0.6px]" },
    ],
    mascotSrc: "/images/qa/mascot-humanoid.png",
    buttonColor: "blue",
  },
] as const;

const PIXEL_ARROW_BUTTON_STYLES: Record<AdminFeatureButtonColor, string> = {
  blue:
    "bg-azure-blue " +
    "shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-8px_0_0_0_var(--color-twilight-indigo),inset_0_-8px_0_0_var(--color-twilight-indigo)] " +
    "group-active:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-3px_0_0_0_var(--color-twilight-indigo),inset_0_-3px_0_0_var(--color-twilight-indigo)]",
  pink:
    "bg-lotus-pink " +
    "shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-8px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-8px_0_0_var(--color-lotus-pink-shadow)] " +
    "group-active:shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-3px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-3px_0_0_var(--color-lotus-pink-shadow)]",
};

function AdminFeatureTicketCard({
  card,
  index,
}: {
  card: AdminFeatureCardItem;
  index: number;
}) {
  return (
    <div
      style={{ animationDelay: `${index * 60}ms` }}
      className="h-[150px] w-[324px] shrink-0 animate-[home-card-enter_420ms_cubic-bezier(0.22,1,0.36,1)_both] min-[390px]:h-[169px] min-[390px]:w-[365px] min-[500px]:h-[218px] min-[500px]:w-[471px] min-[620px]:h-[272px] min-[620px]:w-[588px] lg:h-[218px] lg:w-[471px] xl:h-[272px] xl:w-[588px] motion-reduce:animate-none"
    >
      <Link
        href={card.href}
        aria-label={card.ariaLabel}
        className="group relative flex h-[272px] w-[588px] origin-top-left scale-[0.55] select-none transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-lotus-pink min-[390px]:scale-[0.62] min-[500px]:scale-[0.8] min-[620px]:scale-100 lg:scale-[0.8] xl:scale-100 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
      >
        {/* Left underwater notched artwork stub (348x272) */}
        <div className="relative h-[272px] w-[348px] shrink-0">
          <Image
            src="/images/admin/hub/ticket-stub-ocean.png"
            alt=""
            width={272}
            height={348}
            priority
            unoptimized
            className={ROTATED}
          />
          <div className="pointer-events-none absolute top-[36px] left-[74px] z-10 size-[200px]">
            <Image
              src={card.mascotSrc}
              alt=""
              width={200}
              height={200}
              priority
              unoptimized
              className="size-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 motion-reduce:group-hover:scale-100"
            />
          </div>
        </div>

        {/* Right white notched panel (240x272) */}
        <div className="relative flex h-[272px] w-[240px] shrink-0 flex-col items-center justify-center gap-[24px] px-4 py-8">
          <Image
            src="/images/admin/hub/ticket-stub-white.svg"
            alt=""
            width={272}
            height={240}
            unoptimized
            className={ROTATED}
          />

          <h2 className="relative z-10 text-center font-display leading-[1.2] font-bold whitespace-nowrap text-deep-ocean">
            {card.titleLines.map((line) => (
              <span
                key={line.text}
                className={cn("block leading-[1.2]", line.sizeClass)}
              >
                {line.text}
              </span>
            ))}
          </h2>

          <span
            aria-hidden="true"
            className={cn(
              "relative z-10 flex h-[56px] w-[174px] shrink-0 items-center justify-center p-4 transition-[transform,filter,box-shadow] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:brightness-[1.06] group-active:translate-y-[2px] group-active:brightness-95 motion-reduce:transition-none motion-reduce:group-active:translate-y-0",
              PIXEL_ARROW_BUTTON_STYLES[card.buttonColor],
            )}
          >
            <Image
              src="/images/admin/hub/arrow-right.svg"
              alt=""
              width={24}
              height={24}
              unoptimized
              className="block size-[24px] shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
            />
          </span>
        </div>

        {/* Vertical dashed tear line along the stub seam (x = 348px) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-[348px] z-20 h-[272px] w-[4px] -translate-x-1/2"
        >
          <Image
            src="/images/admin/hub/ticket-divider.svg"
            alt=""
            width={272}
            height={4}
            unoptimized
            className={`${ROTATED} h-[3.32px] w-[272px]`}
          />
        </div>
      </Link>
    </div>
  );
}

/**
 * Admin Hub Page (`/admin`, Figma 826:11921 `[ADMIN] Admin Page`).
 * Displays navigation cards to all admin tools: Q&A Session, Lost & Found, Dashboard, and Workshop.
 */
export function AdminHubPage() {
  const { data: currentUser } = useCurrentUser();

  return (
    <main className="relative flex min-h-dvh w-full flex-1 flex-col items-center overflow-x-clip bg-deep-ocean max-lg:-mb-28">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden select-none"
      >
        <Image
          src="/images/admin/hub/bg.png"
          alt=""
          fill
          priority
          unoptimized
          className="object-cover"
        />
        <UnderwaterAmbience />
      </div>

      <div className="relative z-20 flex w-full max-w-[1200px] flex-1 flex-col items-center gap-6 px-4 pt-8 pb-36 sm:gap-8 sm:px-6 lg:pt-[144px] lg:pb-12 xl:px-0 xl:pt-[160px]">
        <header className="relative flex w-full items-center justify-center lg:h-[86px]">
          <h1 className="text-center font-display text-[48px] leading-[1.2] font-bold tracking-[1.92px] whitespace-nowrap text-white sm:text-[60px] sm:tracking-[2.4px] lg:text-[72px] lg:tracking-[2.88px]">
            Admin
          </h1>
          <div className="absolute right-0 lg:hidden">
            <UserAvatarMenu user={currentUser} />
          </div>
        </header>

        <nav
          aria-label="ฟีเจอร์สำหรับผู้ดูแลระบบ"
          className="grid grid-cols-1 justify-items-center gap-5 sm:gap-6 lg:grid-cols-2 lg:gap-6"
        >
          {ADMIN_FEATURE_CARDS.map((card, index) => (
            <AdminFeatureTicketCard key={card.id} card={card} index={index} />
          ))}
        </nav>
      </div>
    </main>
  );
}
