import { TicketInfoCard } from "@/features/ticket/components/ticket-info-card";
import type { MyWorkshopTicket } from "../types";

interface MyWorkshopTicketListProps {
  tickets: readonly MyWorkshopTicket[];
  onCancel: (ticket: MyWorkshopTicket) => void;
  cancellingRegistrationId?: string | null;
}

/**
 * Renders the user's active Workshop tickets as a vertical list using the shared
 * TicketInfoCard stub and per-workshop cover artwork from `/my-ticket`.
 */
export function MyWorkshopTicketList({
  tickets,
  onCancel,
  cancellingRegistrationId = null,
}: MyWorkshopTicketListProps) {
  if (tickets.length === 0) {
    return null;
  }

  return (
    <section aria-label="Workshop ที่ลงทะเบียนไว้" className="w-full">
      <ul className="flex w-full flex-col items-center gap-6">
        {tickets.map((ticket) => (
          <li key={ticket.registration_id} className="w-full">
            <TicketInfoCard
              ticket={ticket}
              onCancel={() => onCancel(ticket)}
              isCancelling={cancellingRegistrationId === ticket.registration_id}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
