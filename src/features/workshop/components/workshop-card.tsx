import Image from "next/image";
import { cn } from "@/lib/utils";
import type { Workshop, WorkshopCardStatus, WorkshopSession } from "../types";
import { formatTime, formatTimeRange, getWorkshopImageSrc } from "../utils";
import { WorkshopSeatIndicator } from "./workshop-seat-indicator";
import { WorkshopStatusBadge } from "./workshop-status-badge";

// 4px pixel outline per status (Figma Workshop Card drop-shadow colours)
const CARD_OUTLINE: Record<WorkshopCardStatus, string> = {
  open: "shadow-[0_4px_0_0_var(--color-lotus-pink),4px_0_0_0_var(--color-lotus-pink),0_-4px_0_0_var(--color-lotus-pink),-4px_0_0_0_var(--color-lotus-pink)]",
  "not-open-yet":
    "shadow-[0_4px_0_0_var(--color-dreamy-sky),4px_0_0_0_var(--color-dreamy-sky),0_-4px_0_0_var(--color-dreamy-sky),-4px_0_0_0_var(--color-dreamy-sky)]",
  full: "shadow-[0_4px_0_0_var(--color-dreamy-sky),4px_0_0_0_var(--color-dreamy-sky),0_-4px_0_0_var(--color-dreamy-sky),-4px_0_0_0_var(--color-dreamy-sky)]",
  closed:
    "shadow-[0_4px_0_0_var(--color-dreamy-sky),4px_0_0_0_var(--color-dreamy-sky),0_-4px_0_0_var(--color-dreamy-sky),-4px_0_0_0_var(--color-dreamy-sky)]",
  overlap:
    "shadow-[0_4px_0_0_var(--color-dreamy-sky),4px_0_0_0_var(--color-dreamy-sky),0_-4px_0_0_var(--color-dreamy-sky),-4px_0_0_0_var(--color-dreamy-sky)]",
  registered:
    "shadow-[0_4px_0_0_var(--color-moonlit-lavender),4px_0_0_0_var(--color-moonlit-lavender),0_-4px_0_0_var(--color-moonlit-lavender),-4px_0_0_0_var(--color-moonlit-lavender)]",
};

interface WorkshopCardProps {
  workshop: Workshop;
  session: WorkshopSession;
  status: WorkshopCardStatus;
}

export function WorkshopCard({ workshop, session, status }: WorkshopCardProps) {
  return (
    <article
      className={cn(
        "group flex w-full flex-col items-center gap-2 bg-white transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 motion-reduce:transition-none",
        CARD_OUTLINE[status]
      )}
    >
      <div className="relative aspect-video w-full overflow-hidden">
        <Image
          src={getWorkshopImageSrc(workshop.name)}
          alt={workshop.name}
          fill
          sizes="354px"
          className="object-cover transition-transform duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] motion-reduce:transition-none"
        />
      </div>

      <div className="flex w-full flex-col gap-2 p-1">
        <div className="flex w-full flex-col gap-1">
          <div className="flex w-full flex-col">
            <h2 className="text-[20px] leading-[1.2] font-bold tracking-[0.1px] text-deep-ocean">
              {workshop.name}
            </h2>
            {workshop.description ? (
              <p className="text-[16px] leading-[1.6] font-light text-twilight-indigo">
                {workshop.description}
              </p>
            ) : null}
          </div>

          <div className="flex items-start gap-3 text-[14px] leading-[1.6] font-light whitespace-nowrap text-deep-ocean">
            {workshop.location ? (
              <p className="flex items-center gap-1">
                <Image
                  src="/images/workshop/map-pin.svg"
                  alt="ห้อง"
                  width={16}
                  height={16}
                  unoptimized
                  className="block shrink-0"
                />
                {workshop.location}
              </p>
            ) : null}
            <p className="flex items-center gap-1">
              <Image
                src="/images/workshop/clock.svg"
                alt="เวลา"
                width={16}
                height={16}
                unoptimized
                className="block shrink-0"
              />
              {formatTimeRange(session.start_at, session.end_at)}
            </p>
          </div>
        </div>

        <div className="flex w-full items-center gap-8">
          <WorkshopSeatIndicator
            status={status}
            registered={session.registered_count}
            capacity={session.capacity}
            opensAt={formatTime(session.registration_open_at)}
          />
          <WorkshopStatusBadge status={status} />
        </div>
      </div>
    </article>
  );
}
