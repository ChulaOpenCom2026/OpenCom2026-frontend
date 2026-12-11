import { TicketInfoCard } from "@/features/ticket/components/ticket-info-card";
import type { MyWorkshopTicket } from "../types";

interface MyWorkshopTicketCardProps {
  ticket: MyWorkshopTicket;
  onCancel: () => void;
  isCancelling?: boolean;
}

/**
 * Reuses the shared TicketInfoCard from `/my-ticket` so the Workshop ticket stub
 * and room photo look identical across `/workshops` and `/my-ticket`.
 */
export function MyWorkshopTicketCard({
  ticket,
  onCancel,
  isCancelling = false,
}: MyWorkshopTicketCardProps) {
  return (
    <section aria-label="Workshop ที่ลงทะเบียนไว้" className="w-full">
      <TicketInfoCard ticket={ticket} onCancel={onCancel} isCancelling={isCancelling} />
    </section>
  );
}
