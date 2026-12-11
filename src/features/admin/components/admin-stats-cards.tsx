import Image from "next/image";

export interface AdminStatsCardsProps {
  totalUsers: number | null;
  totalQaParticipants: number | null;
  totalWorkshopParticipants: number | null;
  isLoading?: boolean;
}

function formatMetric(value: number | null, isLoading: boolean): string {
  if (isLoading || value === null) {
    return "-";
  }
  return String(value);
}

/**
 * Top 3 KPI summary cards for Admin Dashboard (Figma 805:10093):
 * 1. ผู้สมัครสมาชิกทั้งหมด (gradient pink -> lavender + wave)
 * 2. ผู้เข้าร่วม Q&A (twilight-indigo + moonlit-lavender count)
 * 3. ผู้เข้าร่วม Workshop (twilight-indigo + dreamy-sky count)
 */
export function AdminStatsCards({
  totalUsers,
  totalQaParticipants,
  totalWorkshopParticipants,
  isLoading = false,
}: AdminStatsCardsProps) {
  return (
    <div className="grid w-full grid-cols-1 gap-6 sm:grid-cols-[282px_1fr_1fr]">
      {/* Card 1: Total Registered Users (Figma 826:10576) */}
      <div
        className="relative h-[124px] w-full overflow-clip rounded-[16px]"
        style={{
          backgroundImage:
            "linear-gradient(147.45deg, var(--color-lotus-pink) 6.06%, var(--color-moonlit-lavender) 87.63%)",
        }}
      >
        <div className="relative z-10 flex flex-col gap-2 px-6 pt-4 text-deep-ocean">
          <p className="text-[16px] leading-[1.6] font-bold">ผู้สมัครสมาชิกทั้งหมด</p>
          <div className="flex h-[58px] items-baseline gap-2 whitespace-nowrap">
            <p className="font-display text-[48px] leading-[1.2] font-bold tracking-[0.96px] tabular-nums">
              {formatMetric(totalUsers, isLoading)}
            </p>
            <p className="text-[12px] leading-[1.6] font-bold">คน</p>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 left-0 h-[49px]"
        >
          <Image
            src="/images/admin/stat-card-wave.svg"
            alt=""
            width={282}
            height={49}
            unoptimized
            className="block h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Card 2: Q&A Participants (Figma 826:10571) */}
      <div className="flex h-[124px] flex-col justify-center gap-2 overflow-clip rounded-[16px] bg-twilight-indigo p-4">
        <p className="text-[16px] leading-[1.6] font-bold text-white">ผู้เข้าร่วม Q&amp;A</p>
        <div className="flex items-baseline gap-2 whitespace-nowrap">
          <p className="font-display text-[48px] leading-[1.2] font-bold tracking-[0.96px] text-moonlit-lavender tabular-nums">
            {formatMetric(totalQaParticipants, isLoading)}
          </p>
          <p className="text-[12px] leading-[1.6] font-bold text-white">คน</p>
        </div>
      </div>

      {/* Card 3: Workshop Participants (Figma 805:10106) */}
      <div className="flex h-[124px] flex-col justify-center gap-2 overflow-clip rounded-[16px] bg-twilight-indigo p-4">
        <p className="text-[16px] leading-[1.6] font-bold text-white">ผู้เข้าร่วม Workshop</p>
        <div className="flex items-baseline gap-2 whitespace-nowrap">
          <p className="font-display text-[48px] leading-[1.2] font-bold tracking-[0.96px] text-dreamy-sky tabular-nums">
            {formatMetric(totalWorkshopParticipants, isLoading)}
          </p>
          <p className="text-[12px] leading-[1.6] font-bold text-white">คน</p>
        </div>
      </div>
    </div>
  );
}
