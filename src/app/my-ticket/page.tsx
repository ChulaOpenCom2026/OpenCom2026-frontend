import type { Metadata } from "next";
import { Suspense } from "react";
import { IN_DEVELOPMENT_PAGES } from "@/components/page/in-development-page/const";
import { InDevelopmentPage } from "@/components/page/in-development-page/in-development-page";
import { TicketView, TicketViewWithParams } from "@/features/ticket/components/ticket-view";

export const metadata: Metadata = {
  title: "My Ticket | OpenCom 2026",
  description: "บัตรเข้าร่วมงาน บัตรคิว Q&A และรอบ Workshop ของคุณในงาน OpenCom CU 2026",
};

export default function MyTicketPage() {
  if (IN_DEVELOPMENT_PAGES.myTicket) {
    return <InDevelopmentPage page="myTicket" />;
  }

  return (
    <Suspense fallback={<TicketView />}>
      <TicketViewWithParams />
    </Suspense>
  );
}
