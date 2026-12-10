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

/** Time-slot chips (Figma 556:3042 Selected / 556:3046 Default pixel outline) */
export function WorkshopFilter({ slots, selected, onSelect }: WorkshopFilterProps) {
  return (
    <div role="group" aria-label="เลือกรอบเวลา" className="grid w-full grid-cols-2 gap-3">
      {slots.map((slot) => {
        const isSelected = slot.startAt === selected;

        return (
          <button
            key={slot.startAt}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(slot.startAt)}
            className={cn(
              "flex h-10 cursor-pointer items-center justify-center px-4 py-2 text-[14px] leading-[1.6] font-bold whitespace-nowrap",
              "transition-[background-color,color,box-shadow,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:translate-y-0.5 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lotus-pink motion-reduce:transition-none",
              isSelected
                ? "bg-lotus-pink text-deep-ocean shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean)]"
                : "bg-white text-twilight-indigo shadow-[0_4px_0_0_var(--color-twilight-indigo),0_-4px_0_0_var(--color-twilight-indigo),4px_0_0_0_var(--color-twilight-indigo),-4px_0_0_0_var(--color-twilight-indigo)] hover:bg-blush-dawn"
            )}
          >
            {slot.label}
          </button>
        );
      })}
    </div>
  );
}
