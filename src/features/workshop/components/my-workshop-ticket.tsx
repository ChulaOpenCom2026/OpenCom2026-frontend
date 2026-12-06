import Image from "next/image";
import type { MyWorkshopTicket } from "../types";
import { formatTimeRange } from "../utils";

// The Figma ticket is drawn vertically and turned a quarter (rotate -90° + flip),
// so the stub shapes and the tear line are rotated the same way here.
const ROTATED = "absolute top-1/2 left-1/2 block max-w-none -translate-x-1/2 -translate-y-1/2 -rotate-90 -scale-y-100";

interface MyWorkshopTicketCardProps {
  ticket: MyWorkshopTicket;
  onCancel: () => void;
}

/** Ticket stub for the signed-in user's registration (Figma Workshop > Frame 61) */
export function MyWorkshopTicketCard({ ticket, onCancel }: MyWorkshopTicketCardProps) {
  return (
    <section aria-label="Workshop ที่ลงทะเบียนไว้" className="relative flex h-40 w-full">
      <div className="relative flex h-40 w-[208px] shrink-0 items-center justify-center">
        <Image
          src="/images/workshop/ticket-stub-left.svg"
          alt=""
          width={160}
          height={208}
          unoptimized
          className={ROTATED}
        />
        <div className="relative flex h-[72px] w-[120px] items-center justify-center bg-morning-blue">
          <p className="w-16 text-[14px] leading-[1.6] font-bold text-white">OpenCom CU 2026</p>
        </div>
      </div>

      <div className="relative flex h-40 min-w-0 flex-1 flex-col gap-3 px-2 py-3">
        <Image
          src="/images/workshop/ticket-stub-right.svg"
          alt=""
          width={160}
          height={146}
          unoptimized
          className={ROTATED}
        />
        <div className="relative flex min-h-0 flex-1 flex-col gap-1">
          <p className="text-[14px] leading-[1.6] font-bold text-black">{ticket.workshop.name}</p>
          <div className="flex flex-col text-[12px] leading-[1.6] font-bold whitespace-nowrap text-deep-ocean">
            {ticket.workshop.location ? (
              <p className="flex items-center gap-1">
                <Image
                  src="/images/workshop/ticket-map-pin.svg"
                  alt="ห้อง"
                  width={12}
                  height={12}
                  unoptimized
                  className="block shrink-0"
                />
                {ticket.workshop.location}
              </p>
            ) : null}
            <p className="flex items-center gap-1">
              <Image
                src="/images/workshop/ticket-clock.svg"
                alt="เวลา"
                width={12}
                height={12}
                unoptimized
                className="block shrink-0"
              />
              {formatTimeRange(ticket.session.start_at, ticket.session.end_at)}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCancel}
          disabled={!ticket.can_cancel}
          className={
            "relative ml-1 flex h-10 w-fit shrink-0 cursor-pointer items-center justify-center bg-white px-4 py-2 text-[14px] leading-[1.6] font-bold whitespace-nowrap text-lotus-pink " +
            "shadow-[0_4px_0_0_var(--color-lotus-pink-shadow),0_-4px_0_0_var(--color-lotus-pink-shadow),4px_0_0_0_var(--color-lotus-pink-shadow),-4px_0_0_0_var(--color-lotus-pink-shadow),inset_-4px_0_0_0_var(--color-lotus-pink),inset_0_-4px_0_0_var(--color-lotus-pink)] " +
            "transition-[transform,background-color] duration-150 hover:bg-blush-dawn active:translate-y-0.5 " +
            "focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-lotus-pink " +
            "disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none"
          }
        >
          ยกเลิกลงทะเบียน
        </button>
      </div>

      {/* Dashed tear line between the stub and the details */}
      <div aria-hidden="true" className="pointer-events-none absolute top-0 left-[207px] h-40 w-0.5">
        <Image
          src="/images/workshop/ticket-divider.svg"
          alt=""
          width={160}
          height={2}
          unoptimized
          className={ROTATED}
        />
      </div>
    </section>
  );
}
