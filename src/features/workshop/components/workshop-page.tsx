"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { MOCK_MY_TICKET, MOCK_NOW, MOCK_SESSIONS, MOCK_WORKSHOPS } from "../mock-data";
import type { MyWorkshopTicket, WorkshopSession } from "../types";
import { formatTimeRange } from "../utils";
import { MyWorkshopTicketCard } from "./my-workshop-ticket";
import { WorkshopFilter, type WorkshopTimeSlot } from "./workshop-filter";
import { WorkshopList } from "./workshop-list";
import { CancelWorkshopModal } from "./workshop-modals";

// Mock clock (see mock-data.ts); switch to Date.now() once the API is wired up
const NOW = Date.parse(MOCK_NOW);

function getTimeSlots(sessions: readonly WorkshopSession[]): WorkshopTimeSlot[] {
  const slots = new Map<string, WorkshopTimeSlot>();
  for (const session of sessions) {
    if (!slots.has(session.start_at)) {
      slots.set(session.start_at, {
        startAt: session.start_at,
        label: formatTimeRange(session.start_at, session.end_at),
      });
    }
  }
  return [...slots.values()].sort((a, b) => Date.parse(a.startAt) - Date.parse(b.startAt));
}

/** Default slot: the one the user registered for, else the first that has not ended */
function getDefaultSlot(
  slots: readonly WorkshopTimeSlot[],
  sessions: readonly WorkshopSession[],
  myTicket: MyWorkshopTicket | null
): string {
  if (myTicket?.status === "registered") {
    return myTicket.session.start_at;
  }
  const upcoming = slots.find((slot) =>
    sessions.some((session) => session.start_at === slot.startAt && Date.parse(session.end_at) > NOW)
  );
  return (upcoming ?? slots[0])?.startAt ?? "";
}

export function WorkshopPage() {
  const [sessions, setSessions] = useState<readonly WorkshopSession[]>(MOCK_SESSIONS);
  const [myTicket, setMyTicket] = useState<MyWorkshopTicket | null>(MOCK_MY_TICKET);
  const [cancelOpen, setCancelOpen] = useState(false);

  const slots = useMemo(() => getTimeSlots(sessions), [sessions]);
  const [selectedSlot, setSelectedSlot] = useState(() =>
    getDefaultSlot(slots, sessions, myTicket)
  );
  const slotSessions = sessions.filter((session) => session.start_at === selectedSlot);

  function confirmCancel() {
    if (!myTicket) return;
    // Mock of POST /api/workshops/registrations/:registrationId/cancel (frees the seat)
    const cancelledSessionId = myTicket.session.id;
    setSessions((current) =>
      current.map((session) =>
        session.id === cancelledSessionId
          ? { ...session, registered_count: Math.max(0, session.registered_count - 1) }
          : session
      )
    );
    setMyTicket(null);
    setCancelOpen(false);
  }

  return (
    <main className="relative flex min-h-dvh w-full flex-1 flex-col items-center bg-blush-dawn px-6 pt-12 pb-[136px] -mb-28">
      <div className="flex w-full max-w-[354px] flex-col items-center gap-8">
        {/* Avatar from Figma (Workshop > Ellipse 1); its purpose is not defined yet */}
        <Image
          src="/images/workshop/avatar.png"
          alt=""
          width={40}
          height={40}
          className="absolute top-[9px] right-6 size-10 rounded-full"
        />

        <header className="flex w-full flex-col gap-1">
          <h1 className="w-fit bg-linear-to-r from-lotus-pink to-moonlit-lavender bg-clip-text font-display text-[48px] leading-[1.2] font-bold tracking-[0.96px] text-transparent">
            Workshop
          </h1>
          <p className="text-[14px] leading-[1.6] font-light text-twilight-indigo">
            กิจกรรมลงมือทำสำหรับน้อง ม.ปลาย ห้องละ 1 หัวข้อ รอบละไม่เกิน 45 นาที ไม่ต้องมีพื้นฐาน
            ให้น้องลองเรียนวิศวกรรมคอมจริงผ่านเกมสั้น ๆ เห็นว่าภาคเรียนอะไร ทำอะไรได้
          </p>
        </header>

        {myTicket?.status === "registered" ? (
          <MyWorkshopTicketCard ticket={myTicket} onCancel={() => setCancelOpen(true)} />
        ) : null}

        <WorkshopFilter slots={slots} selected={selectedSlot} onSelect={setSelectedSlot} />

        <WorkshopList
          workshops={MOCK_WORKSHOPS}
          sessions={slotSessions}
          myTicket={myTicket}
          now={NOW}
        />

        {/* Figma gives no action for this button yet (no scanner flow designed) */}
        <button
          type="button"
          className={
            "mt-2 flex h-14 w-[calc(100%-2px)] cursor-pointer items-center justify-center gap-2 bg-lotus-pink px-8 py-4 text-[20px] leading-[1.2] font-bold tracking-[0.1px] whitespace-nowrap text-white " +
            "shadow-[0_4px_0_0_var(--color-deep-ocean),0_-4px_0_0_var(--color-deep-ocean),4px_0_0_0_var(--color-deep-ocean),-4px_0_0_0_var(--color-deep-ocean),inset_-8px_0_0_0_var(--color-lotus-pink-shadow),inset_0_-8px_0_0_var(--color-lotus-pink-shadow)] " +
            "transition-[transform,filter] duration-150 hover:brightness-105 active:translate-y-0.5 " +
            "focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-lotus-pink motion-reduce:transition-none"
          }
        >
          <Image
            src="/images/workshop/scan-qr-code.svg"
            alt=""
            width={20}
            height={20}
            unoptimized
            className="block shrink-0"
          />
          แสกน QR ที่โต๊ะลงทะเบียน
        </button>
      </div>

      <CancelWorkshopModal
        open={cancelOpen}
        onOpenChange={setCancelOpen}
        onConfirmCancel={confirmCancel}
      />
    </main>
  );
}
