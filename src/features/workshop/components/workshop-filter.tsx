import { cn } from "@/lib/utils";

export interface WorkshopTimeSlot {
  /** Session start ISO time; identifies the slot */
  startAt: string;
  label: string;
}

interface WorkshopFilterProps {
  slots: readonly WorkshopTimeSlot[];
  selected: string;
  onSelect: (startAt: string) => void;
}

/** Time-slot chips (Figma Filter Chip: Default = selected, Variant3 = unselected, Variant2 = hover) */
export function WorkshopFilter({ slots, selected, onSelect }: WorkshopFilterProps) {
  return (
    <div role="group" aria-label="เลือกรอบเวลา" className="grid w-full grid-cols-2 gap-2">
      {slots.map((slot) => {
        const isSelected = slot.startAt === selected;

        return (
          <button
            key={slot.startAt}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(slot.startAt)}
            className={cn(
              "flex h-10 cursor-pointer items-center justify-center rounded-[4px] border px-4 py-2 text-[14px] leading-[1.6] font-bold whitespace-nowrap",
              "transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lotus-pink motion-reduce:transition-none",
              isSelected
                ? "border-lotus-pink bg-lotus-pink text-deep-ocean"
                : "border-morning-blue bg-white text-dreamy-sky hover:bg-blush-dawn"
            )}
          >
            {slot.label}
          </button>
        );
      })}
    </div>
  );
}
