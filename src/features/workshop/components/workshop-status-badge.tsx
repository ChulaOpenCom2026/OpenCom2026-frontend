import { cn } from "@/lib/utils";
import type { WorkshopCardStatus } from "../types";

// Pixel outline = four flat 4px shadows that leave the corners empty (Figma drop-shadow stack),
// plus an inset bevel on the right and bottom edges.
const STATUS_STYLES: Record<WorkshopCardStatus, { label: string; className: string }> = {
  open: {
    label: "กำลังรับสมัคร",
    className:
      "bg-azure-blue text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-4px_0_0_0_var(--color-twilight-indigo),inset_0_-4px_0_0_var(--color-twilight-indigo)]",
  },
  "not-open-yet": {
    label: "ยังไม่เปิดให้ลงทะเบียน",
    className:
      "bg-dreamy-sky text-deep-ocean shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-6px_0_0_0_var(--color-morning-blue),inset_0_-6px_0_0_var(--color-morning-blue)]",
  },
  full: {
    label: "เต็มแล้ว",
    className:
      "bg-sapphire-blue text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-6px_0_0_0_var(--color-twilight-indigo),inset_0_-6px_0_0_var(--color-twilight-indigo)]",
  },
  closed: {
    label: "ปิดรับสมัครแล้ว",
    className:
      "bg-twilight-indigo text-sapphire-blue shadow-[0_4px_0_0_var(--color-sapphire-blue),0_-4px_0_0_var(--color-sapphire-blue),4px_0_0_0_var(--color-sapphire-blue),-4px_0_0_0_var(--color-sapphire-blue)]",
  },
  overlap: {
    label: "เวลาซ้อนทับ",
    className:
      "bg-twilight-indigo text-dreamy-sky shadow-[0_4px_0_0_var(--color-sapphire-blue),0_-4px_0_0_var(--color-sapphire-blue),4px_0_0_0_var(--color-sapphire-blue),-4px_0_0_0_var(--color-sapphire-blue)]",
  },
  registered: {
    label: "คุณลงทะเบียนแล้ว",
    className:
      "bg-lotus-pink-shadow text-white shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-6px_0_0_0_var(--color-deep-coral),inset_0_-6px_0_0_var(--color-deep-coral)]",
  },
};

/**
 * Status "button" at the bottom of a Workshop Card (Figma Workshop Card > Button).
 * Registration happens by scanning the QR code at the desk, so this only shows the state.
 */
export function WorkshopStatusBadge({
  status,
  className,
}: {
  status: WorkshopCardStatus;
  className?: string;
}) {
  const { label, className: statusClassName } = STATUS_STYLES[status];

  return (
    <span
      className={cn(
        "flex h-10 min-w-0 flex-1 items-center justify-center px-4 py-2 text-[14px] leading-[1.6] font-bold whitespace-nowrap",
        statusClassName,
        className
      )}
    >
      {label}
    </span>
  );
}
