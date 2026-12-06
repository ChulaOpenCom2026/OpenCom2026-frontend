import type { MyWorkshopTicket, Workshop, WorkshopSession } from "../types";
import { getSessionStatus } from "../utils";
import { WorkshopCard } from "./workshop-card";

interface WorkshopListProps {
  workshops: readonly Workshop[];
  /** Sessions of the selected time slot */
  sessions: readonly WorkshopSession[];
  myTicket: MyWorkshopTicket | null;
  now: number;
}

export function WorkshopList({ workshops, sessions, myTicket, now }: WorkshopListProps) {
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
      <p className="w-full py-8 text-center text-[14px] leading-[1.6] font-light text-twilight-indigo">
        ไม่มี Workshop ในรอบนี้
      </p>
    );
  }

  return (
    <ul className="flex w-full flex-col gap-6">
      {items.map(({ workshop, session }) => (
        <li key={session.id}>
          <WorkshopCard
            workshop={workshop}
            session={session}
            status={getSessionStatus(session, myTicket, now)}
          />
        </li>
      ))}
    </ul>
  );
}
