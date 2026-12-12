import { ScrollReveal } from "@/components/ui/scroll-reveal";
import type { MyWorkshopTicket, Workshop, WorkshopSession } from "../types";
import { getSessionStatus } from "../utils";
import { WorkshopCard } from "./workshop-card";

interface WorkshopListProps {
  workshops: readonly Workshop[];
  /** Sessions of the selected time slot */
  sessions: readonly WorkshopSession[];
  myTickets: readonly MyWorkshopTicket[];
  now: number;
}

export function WorkshopList({ workshops, sessions, myTickets, now }: WorkshopListProps) {
  const items = sessions
    .filter((session) => !session.is_cancelled)
    .flatMap((session) => {
      const workshop = workshops.find((item) => item.id === session.workshop_id);
      return workshop ? [{ workshop, session }] : [];
    })
    // Figma lists rooms in order (501 → 504); the API orders workshops by name
    .sort((a, b) => (a.workshop.location ?? "").localeCompare(b.workshop.location ?? "", "th"));

  if (items.length === 0) {
    return (
      <p className="w-full animate-[home-card-enter_340ms_cubic-bezier(0.22,1,0.36,1)_both] py-8 text-center text-[14px] leading-[1.6] font-light text-white/90 motion-reduce:animate-none">
        ไม่มี Workshop ในรอบนี้
      </p>
    );
  }

  return (
    <ul className="flex w-full flex-col gap-6">
      {items.map(({ workshop, session }, idx) => (
        <li key={session.id}>
          <ScrollReveal
            delayMs={Math.min(idx, 3) * 70}
            animationClassName="animate-[home-card-enter_460ms_cubic-bezier(0.22,1,0.36,1)_both]"
          >
            <WorkshopCard
              workshop={workshop}
              session={session}
              status={getSessionStatus(session, myTickets, now)}
            />
          </ScrollReveal>
        </li>
      ))}
    </ul>
  );
}
